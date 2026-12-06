import { ApiError, apiFetch, firstValidationError, type PaginationMeta } from '@/lib/api'

export type ServiceCategoryOption = {
  id: number
  slug: string
  name: string
  sort_order: number
}

export type BusinessProduct = {
  name: string
  price?: string | null
  category?: string | null
  status?: string | null
}

export type BusinessChannel = {
  name: string
  status?: string | null
}

export type BusinessLegality = {
  name: string
  status?: string | null
}

export type BusinessProfile = {
  id: number
  user_id: number
  business_name: string
  owner_name: string | null
  category: string | null
  established_year: number | null
  location: string | null
  employee_count: string | null
  description: string | null
  main_product: string | null
  target_customers: string | null
  sales_area: string | null
  product_count: number | null
  products: BusinessProduct[]
  digital_channels: BusinessChannel[]
  legalities: BusinessLegality[]
  goals: string[]
  target_statement: string | null
  logo_path: string | null
  created_at: string | null
  updated_at: string | null
}

export type BusinessProfileInput = Partial<Omit<BusinessProfile, 'id' | 'user_id' | 'created_at' | 'updated_at'>>

export type ProfessionalService = {
  id: number
  service_category_id: number
  category: ServiceCategoryOption | null
  title: string
  description: string | null
  skills: string[]
  active: boolean
  sort_order: number
}

export type PortfolioItem = {
  id: number
  title: string
  description: string | null
  url: string | null
  sort_order: number
}

export type ProfessionalProfile = {
  id: number
  user_id: number
  name: string
  handle: string | null
  title: string | null
  location: string | null
  bio: string | null
  experience: string | null
  skills: string[]
  is_sample: boolean
  services: ProfessionalService[]
  portfolios: PortfolioItem[]
  created_at: string | null
  updated_at: string | null
}

export type DirectoryProfessional = {
  id: number
  user_id: number
  name: string
  handle: string | null
  title: string | null
  location: string | null
  bio: string | null
  skills: string[]
  is_sample: boolean
  services: Array<{
    id: number
    service_category_id: number
    category: ServiceCategoryOption | null
    title: string
    skills: string[]
  }>
  created_at: string | null
}

export type ProfessionalDirectoryResponse = {
  professionals: DirectoryProfessional[]
  meta: PaginationMeta
}

export type ProfessionalServiceInput = {
  id?: number
  service_category_id: number
  title: string
  description?: string | null
  skills?: string[]
  active?: boolean
}

export type PortfolioInput = {
  id?: number
  title: string
  description?: string | null
  url?: string | null
}

export type ProfessionalProfileInput = {
  name?: string
  handle?: string | null
  title?: string | null
  location?: string | null
  bio?: string | null
  experience?: string | null
  skills?: string[]
  services?: ProfessionalServiceInput[]
  portfolios?: PortfolioInput[]
}

export function profileErrorMessage(error: unknown): string {
  if (error instanceof ApiError) return firstValidationError(error) ?? error.message
  return 'Tidak dapat terhubung ke server. Pastikan backend berjalan.'
}

export function getServiceCategories() {
  return apiFetch<{ categories: ServiceCategoryOption[] }>('/service-categories')
}

export function getProfessionals(params: {
  q?: string
  service_category_id?: number | string
  page?: number
  per_page?: number
} = {}) {
  const search = new URLSearchParams()

  if (params.q?.trim()) search.set('q', params.q.trim())
  if (params.service_category_id) search.set('service_category_id', String(params.service_category_id))
  if (params.page) search.set('page', String(params.page))
  if (params.per_page) search.set('per_page', String(params.per_page))

  const query = search.toString()

  return apiFetch<ProfessionalDirectoryResponse>(`/professionals${query ? `?${query}` : ''}`)
}

export function getBusinessProfile() {
  return apiFetch<{ profile: BusinessProfile | null }>('/profile/business')
}

export function saveBusinessProfile(input: BusinessProfileInput) {
  return apiFetch<{ message: string; profile: BusinessProfile }>('/profile/business', {
    method: 'PUT',
    body: JSON.stringify(input),
  })
}

export function getProfessionalProfile() {
  return apiFetch<{ profile: ProfessionalProfile | null; user: { name: string } }>('/profile/professional')
}

export function saveProfessionalProfile(input: ProfessionalProfileInput) {
  return apiFetch<{ message: string; profile: ProfessionalProfile; user: { name: string } }>('/profile/professional', {
    method: 'PUT',
    body: JSON.stringify(input),
  })
}

export function getPublicProfessionalProfile(id: number | string) {
  return apiFetch<{ profile: ProfessionalProfile }>(`/professionals/${id}`)
}

export function getPublicBusinessProfile(id: number | string) {
  return apiFetch<{ profile: BusinessProfile }>(`/businesses/${id}`)
}
