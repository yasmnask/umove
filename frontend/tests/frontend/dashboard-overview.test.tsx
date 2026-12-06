import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { DashboardOverview } from '@/components/dashboard-overview'
import type { AuthUser } from '@/lib/auth'

vi.mock('@/lib/profile-api', () => ({
  getBusinessProfile: vi.fn().mockResolvedValue({ profile: null }),
  profileErrorMessage: () => 'Tidak dapat terhubung ke server.',
}))

vi.mock('@/lib/assessment-api', () => ({
  getAssessmentIndicators: vi.fn().mockResolvedValue({
    dimensions: [],
    meta: { baseline: true, total_dimensions: 0, total_indicators: 0, message: '' },
  }),
  getCurrentAssessment: vi.fn().mockResolvedValue({
    assessment: null,
    progress: { answered: 0, required: 0 },
    meta: { score_available: false, message: '' },
  }),
  assessmentErrorMessage: () => 'Tidak dapat terhubung ke server.',
}))

const umkm: AuthUser = {
  id: 1,
  name: 'Sari Wulandari',
  email: 'sari@example.test',
  role: 'umkm',
  status: 'active',
}

describe('DashboardOverview', () => {
  it('uses the real user name and never shows fake business metrics', async () => {
    render(<DashboardOverview user={umkm} />)

    expect(screen.getByText('Selamat Datang, Sari!')).toBeInTheDocument()
    expect(await screen.findByText('Assessment Belum Dimulai')).toBeInTheDocument()
    expect(screen.getByText('Belum ada kolaborasi aktif')).toBeInTheDocument()
    expect(screen.getByText(/Usaha Anda — Ringkasan/)).toBeInTheDocument()

    expect(screen.queryByText('Baik')).not.toBeInTheDocument()
    expect(screen.queryByText('82%')).not.toBeInTheDocument()
    expect(screen.queryByText('04')).not.toBeInTheDocument()
    expect(screen.queryByText(/Kopi Lereng/)).not.toBeInTheDocument()
  })
})
