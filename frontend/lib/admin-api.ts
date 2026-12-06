import { ApiError, apiFetch, firstValidationError } from '@/lib/api'

export type AdminRole = 'admin' | 'umkm' | 'freelancer'
export type AdminStatusValue = 'active' | 'inactive'

export type AdminUser = {
  id: number
  name: string
  email: string
  role: AdminRole
  status: AdminStatusValue
  created_at: string | null
}

export type AdminOverviewData = {
  users: { total: number; umkm: number; freelancer: number; admin: number }
  indicators: { total: number; needs_validation: number; validated: number }
  dimensions: { total: number; without_indicators: number }
  rules: { total: number; validated_enabled: number }
  categories: { total: number; active: number }
  assessments: { total: number }
}

export type AdminServiceCategory = {
  id: number
  slug: string
  name: string
  active: boolean
  sort_order: number
  usage: { professional_services: number; posts: number }
}

export type AdminIndicator = {
  id: number
  slug: string
  question: string
  type: string
  options: string[]
  validation_status: string
}

export type AdminDimension = {
  id: number
  slug: string
  label: string
  status: string
  indicators_count: number
  indicators: AdminIndicator[]
}

export type AdminAssessmentData = {
  dimensions: AdminDimension[]
  meta: { baseline: boolean; message: string; keuangan_empty: boolean }
}

export type AdminRecommendationsData = {
  rules: unknown[]
  meta: { message: string; reason: string }
}

export type AdminUserInput = {
  name: string
  email: string
  password?: string
  role?: 'umkm' | 'freelancer'
}

export type AdminCategoryInput = {
  name: string
  active?: boolean
}

export function adminErrorMessage(error: unknown): string {
  if (error instanceof ApiError) return firstValidationError(error) ?? error.message
  return 'Tidak dapat terhubung ke server. Pastikan backend berjalan.'
}

export function getAdminOverview() {
  return apiFetch<AdminOverviewData>('/admin/overview')
}

export function getAdminUsers() {
  return apiFetch<{ users: AdminUser[] }>('/admin/users')
}

export function createAdminUser(input: Required<AdminUserInput>) {
  return apiFetch<{ message: string; user: AdminUser }>('/admin/users', {
    method: 'POST',
    body: JSON.stringify(input),
  })
}

export function updateAdminUser(id: number, input: Partial<Omit<AdminUserInput, 'role' | 'password'>> & { status?: AdminStatusValue }) {
  return apiFetch<{ message: string; user: AdminUser }>(`/admin/users/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  })
}

export function getAdminCategories() {
  return apiFetch<{ categories: AdminServiceCategory[] }>('/admin/service-categories')
}

export function createAdminCategory(input: AdminCategoryInput) {
  return apiFetch<{ message: string; category: AdminServiceCategory }>('/admin/service-categories', {
    method: 'POST',
    body: JSON.stringify(input),
  })
}

export function updateAdminCategory(id: number, input: AdminCategoryInput) {
  return apiFetch<{ message: string; category: AdminServiceCategory }>(`/admin/service-categories/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  })
}

export function deleteAdminCategory(id: number) {
  return apiFetch<{ message: string }>(`/admin/service-categories/${id}`, {
    method: 'DELETE',
  })
}

export function getAdminAssessment() {
  return apiFetch<AdminAssessmentData>('/admin/assessment')
}

export function getAdminRecommendations() {
  return apiFetch<AdminRecommendationsData>('/admin/recommendations')
}
