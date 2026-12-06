import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import type { ComponentProps } from 'react'
import { ProfessionalDirectory } from '@/components/professional-directory'
import { getProfessionals, type DirectoryProfessional } from '@/lib/profile-api'

vi.mock('@/lib/profile-api', () => ({
  getProfessionals: vi.fn(),
  profileErrorMessage: () => 'Tidak dapat terhubung ke server.',
}))

const mockedGetProfessionals = vi.mocked(getProfessionals)

const profile: DirectoryProfessional = {
  id: 12,
  user_id: 1,
  name: 'Budi Santoso',
  handle: 'budidesign',
  title: 'Graphic Designer',
  location: 'Jakarta',
  bio: 'Spesialis identitas visual untuk UMKM.',
  skills: ['Branding', 'Logo'],
  is_sample: false,
  services: [
    {
      id: 4,
      service_category_id: 1,
      category: { id: 1, slug: 'branding', name: 'Branding', sort_order: 0 },
      title: 'Desain Logo',
      skills: ['Logo'],
    },
  ],
  created_at: null,
}

function renderDirectory(overrides: Partial<ComponentProps<typeof ProfessionalDirectory>> = {}) {
  return render(
    <ProfessionalDirectory
      query=""
      categoryId=""
      onCategoryChange={() => undefined}
      categories={[{ id: 1, slug: 'branding', name: 'Branding', sort_order: 0 }]}
      categoriesLoading={false}
      categoriesError=""
      onRetryCategories={() => undefined}
      {...overrides}
    />
  )
}

describe('ProfessionalDirectory', () => {
  beforeEach(() => {
    mockedGetProfessionals.mockReset()
    mockedGetProfessionals.mockResolvedValue({
      professionals: [profile],
      meta: { current_page: 1, last_page: 1, per_page: 12, total: 1 },
    })
  })

  it('renders freelancers from the API and does not show demo profile notices', async () => {
    renderDirectory()

    expect(await screen.findByText('Budi Santoso')).toBeInTheDocument()
    expect(screen.getByText('Graphic Designer')).toBeInTheDocument()
    expect(screen.getAllByText('Branding').length).toBeGreaterThan(0)
    expect(screen.getByText('Keahlian: Branding · Logo')).toBeInTheDocument()
    expect(screen.queryByText('Profil contoh')).not.toBeInTheDocument()
    expect(mockedGetProfessionals).toHaveBeenCalledWith({
      q: '',
      service_category_id: undefined,
      page: 1,
      per_page: 12,
    })
  })

  it('shows a clear message when categories fail to load', async () => {
    renderDirectory({ categories: [], categoriesError: 'Kategori gagal dimuat.' })

    expect(screen.getByRole('alert')).toHaveTextContent('Kategori belum tersedia.')
    expect(await screen.findByText('Budi Santoso')).toBeInTheDocument()
  })
})
