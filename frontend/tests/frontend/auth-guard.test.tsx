import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { AuthGuard } from '@/components/auth-guard'
import { getSession, saveSession, type AuthUser } from '@/lib/auth'

const { replace, apiFetch, ApiError } = vi.hoisted(() => {
  class MockApiError extends Error {
    status: number

    constructor(message: string, status: number) {
      super(message)
      this.name = 'ApiError'
      this.status = status
    }
  }

  return {
    replace: vi.fn(),
    apiFetch: vi.fn(),
    ApiError: MockApiError,
  }
})

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace, push: vi.fn() }),
  usePathname: () => '/app',
}))

vi.mock('@/lib/api', () => ({
  apiFetch,
  ApiError,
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

describe('AuthGuard', () => {
  beforeEach(() => {
    window.localStorage.clear()
    window.sessionStorage.clear()
    replace.mockReset()
    apiFetch.mockReset()
  })

  it('redirects unauthenticated users to login with a safe next path', async () => {
    render(<AuthGuard allowedRoles={['umkm']}><div>protected content</div></AuthGuard>)

    await waitFor(() => expect(replace).toHaveBeenCalledWith('/login?next=%2Fapp'))
    expect(screen.queryByText('protected content')).not.toBeInTheDocument()
    expect(apiFetch).not.toHaveBeenCalled()
  })

  it('redirects a user with the wrong role to their own dashboard', async () => {
    saveSession('token-freelancer', freelancer)

    render(<AuthGuard allowedRoles={['umkm']}><div>protected content</div></AuthGuard>)

    await waitFor(() => expect(replace).toHaveBeenCalledWith('/discover'))
    expect(screen.queryByText('protected content')).not.toBeInTheDocument()
  })

  it('allows the correct role and refreshes identity from /me', async () => {
    saveSession('token-umkm', umkm)
    apiFetch.mockResolvedValue({
      user: { ...umkm, name: 'Sari Wulandari Baru' },
    })

    render(<AuthGuard allowedRoles={['umkm']}><div>protected content</div></AuthGuard>)

    expect(await screen.findByText('protected content')).toBeInTheDocument()
    expect(apiFetch).toHaveBeenCalledWith('/me')
    expect(getSession()?.user.name).toBe('Sari Wulandari Baru')
  })

  it('clears an invalid session on 401', async () => {
    saveSession('token-invalid', umkm)
    apiFetch.mockRejectedValue(new ApiError('Unauthorized', 401))

    render(<AuthGuard allowedRoles={['umkm']}><div>protected content</div></AuthGuard>)

    await waitFor(() => expect(replace).toHaveBeenCalledWith('/login?next=%2Fapp'))
    expect(getSession()).toBeNull()
  })

  it('clears an inactive account and redirects to login', async () => {
    saveSession('token-inactive', umkm)
    apiFetch.mockResolvedValue({ user: { ...umkm, status: 'inactive' } })

    render(<AuthGuard allowedRoles={['umkm']}><div>protected content</div></AuthGuard>)

    await waitFor(() => expect(replace).toHaveBeenCalledWith('/login?reason=inactive'))
    expect(getSession()).toBeNull()
  })

  it('keeps the session and shows a retry state when the server cannot be reached', async () => {
    saveSession('token-network', umkm)
    apiFetch.mockRejectedValue(new Error('network down'))

    render(<AuthGuard allowedRoles={['umkm']}><div>protected content</div></AuthGuard>)

    expect(await screen.findByRole('alert')).toHaveTextContent(/Sesi belum dapat diverifikasi/)
    expect(replace).not.toHaveBeenCalled()
    expect(getSession()?.user.name).toBe('Sari Wulandari')
  })
})
