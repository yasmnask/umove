import { ApiError, apiFetch, firstValidationError, type PaginationMeta } from '@/lib/api'
import type { AuthUserRole } from '@/lib/auth'
import type { ServiceCategoryOption } from '@/lib/profile-api'

export type PostType = 'info' | 'promo' | 'need' | 'service'

export type PostMode = 'remote' | 'onsite' | 'hybrid'

export type PostAuthor = {
  id: number
  name: string
  role: AuthUserRole
  profile_id: number | null
  headline: string | null
  handle: string | null
  location: string | null
  avatar_path: string | null
}

export type Post = {
  id: number
  type: PostType
  title: string
  body: string
  category: string | null
  service_category_id: number | null
  skills: string[]
  budget: string | null
  deadline: string | null
  mode: PostMode | null
  author: PostAuthor
  service_category: ServiceCategoryOption | null
  can_manage: boolean
  created_at: string | null
  updated_at: string | null
}

export type PostInput = {
  type: PostType
  title: string
  body: string
  service_category_id: number | null
  skills: string[]
  budget?: string | null
  deadline?: string | null
  mode?: PostMode | null
}

export type PostListResponse = {
  posts: Post[]
  meta: PaginationMeta
}

export type PostListParams = {
  q?: string
  type?: PostType
  service_category_id?: number | string
  page?: number
  per_page?: number
}

export const postTypeOptions: Array<{ value: PostType; label: string; description: string }> = [
  { value: 'info', label: 'Informasi', description: 'Bagikan insight, pengalaman, atau kabar usaha.' },
  { value: 'promo', label: 'Promosi', description: 'Perkenalkan produk, penawaran, atau program usaha.' },
  { value: 'need', label: 'Kebutuhan', description: 'Cari bantuan, partner, atau layanan yang dibutuhkan.' },
  { value: 'service', label: 'Layanan', description: 'Tawarkan keahlian dan layanan profesionalmu.' },
]

export const postModeOptions: Array<{ value: PostMode; label: string }> = [
  { value: 'remote', label: 'Remote' },
  { value: 'onsite', label: 'Onsite' },
  { value: 'hybrid', label: 'Hybrid' },
]

export const postTypeLabels: Record<PostType, string> = {
  info: 'INFO',
  promo: 'PROMO',
  need: 'KEBUTUHAN',
  service: 'LAYANAN',
}

export const postTypeClass: Record<PostType, string> = {
  info: 'bg-muted text-muted-foreground',
  promo: 'bg-accent text-accent-foreground',
  need: 'bg-secondary text-primary',
  service: 'bg-primary/10 text-primary',
}

export const postModeLabels: Record<PostMode, string> = {
  remote: 'Remote',
  onsite: 'Onsite',
  hybrid: 'Hybrid',
}

export function postTypeText(type: PostType) {
  return postTypeOptions.find((option) => option.value === type)?.label ?? 'Postingan'
}

export function allowedPostTypesForRole(role: AuthUserRole): PostType[] {
  if (role === 'freelancer') return ['info', 'service']
  if (role === 'umkm') return ['info', 'promo', 'need']
  return []
}

export function parseSkills(value: string): string[] {
  const skills = value
    .split(/[\n,]/)
    .map((skill) => skill.trim())
    .filter(Boolean)

  return Array.from(new Set(skills.map((skill) => skill.toLowerCase()))).map((key) => (
    skills.find((skill) => skill.toLowerCase() === key) ?? key
  ))
}

export function postAuthorProfileHref(author: PostAuthor): string | null {
  if (!author.profile_id) return null
  if (author.role === 'freelancer') return `/professionals/${author.profile_id}`
  if (author.role === 'umkm') return `/business/${author.profile_id}`
  return null
}

export function postErrorMessage(error: unknown): string {
  if (error instanceof ApiError) return firstValidationError(error) ?? error.message
  return 'Tidak dapat terhubung ke server. Pastikan backend berjalan.'
}

export function getPosts(params: PostListParams = {}) {
  const search = new URLSearchParams()

  if (params.q?.trim()) search.set('q', params.q.trim())
  if (params.type) search.set('type', params.type)
  if (params.service_category_id) search.set('service_category_id', String(params.service_category_id))
  if (params.page) search.set('page', String(params.page))
  if (params.per_page) search.set('per_page', String(params.per_page))

  const query = search.toString()

  return apiFetch<PostListResponse>(`/posts${query ? `?${query}` : ''}`)
}

export function getPost(id: number | string) {
  return apiFetch<{ post: Post }>(`/posts/${id}`)
}

export function createPost(input: PostInput) {
  return apiFetch<{ message: string; post: Post }>('/posts', {
    method: 'POST',
    body: JSON.stringify(input),
  })
}

export function updatePost(id: number | string, input: PostInput) {
  return apiFetch<{ message: string; post: Post }>(`/posts/${id}`, {
    method: 'PUT',
    body: JSON.stringify(input),
  })
}

export function deletePost(id: number | string) {
  return apiFetch<{ message: string }>(`/posts/${id}`, {
    method: 'DELETE',
  })
}
