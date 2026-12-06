import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { AuthSidebar } from '@/components/auth-sidebar'
import { saveSession, type AuthUser } from '@/lib/auth'

vi.mock('next/navigation', () => ({
  usePathname: () => '/app',
}))

const umkm: AuthUser = {
  id: 1,
  name: 'Sari Wulandari',
  email: 'sari@example.test',
  role: 'umkm',
  status: 'active',
}

const freelancer: AuthUser = {
  id: 2,
  name: 'Budi Santoso',
  email: 'budi@example.test',
  role: 'freelancer',
  status: 'active',
}

describe('AuthSidebar identity', () => {
  beforeEach(() => {
    window.localStorage.clear()
    window.sessionStorage.clear()
  })

  it('uses the authenticated UMKM identity and removes the demo admin link', async () => {
    saveSession('token-umkm', umkm)

    render(<AuthSidebar />)

    expect(await screen.findByText('Sari Wulandari')).toBeInTheDocument()
    expect(screen.getByText('UMKM')).toBeInTheDocument()
    expect(screen.queryByText('Rina Pratiwi')).not.toBeInTheDocument()
    expect(screen.queryByText(/Admin preview/)).not.toBeInTheDocument()
  })

  it('shows freelancer-specific navigation', async () => {
    saveSession('token-freelancer', freelancer)

    render(<AuthSidebar />)

    expect(await screen.findByText('Budi Santoso')).toBeInTheDocument()
    expect(screen.getByText('Freelancer')).toBeInTheDocument()
    expect(screen.getByText('Profil profesional')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Profil profesional/ })).toHaveAttribute('href', '/professionals/me/edit')
    expect(screen.queryByText('Penilaian usaha saya')).not.toBeInTheDocument()
  })
})
