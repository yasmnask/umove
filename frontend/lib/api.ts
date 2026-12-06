import { clearSession, getToken } from '@/lib/auth'

const apiUrl = (process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000/api').replace(/\/$/, '')

type ErrorPayload = {
  message?: string
  errors?: Record<string, string[]>
}

export type PaginationMeta = {
  current_page: number
  last_page: number
  per_page: number
  total: number
}

export class ApiError extends Error {
  status: number
  errors?: Record<string, string[]>

  constructor(message: string, status: number, errors?: Record<string, string[]>) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.errors = errors
  }
}

export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken()
  const headers = new Headers(options.headers)
  headers.set('Accept', 'application/json')

  if (!(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json')
  }

  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  const response = await fetch(`${apiUrl}${path}`, {
    ...options,
    headers,
    cache: 'no-store',
  })

  const text = await response.text()
  let payload: unknown = null

  if (text) {
    try {
      payload = JSON.parse(text)
    } catch {
      payload = null
    }
  }

  if (!response.ok) {
    const errorPayload = (payload ?? {}) as ErrorPayload
    const message = errorPayload.message ?? 'Permintaan ke server gagal.'

    if (response.status === 401 && token) {
      clearSession()
    }

    throw new ApiError(message, response.status, errorPayload.errors)
  }

  return payload as T
}

export function firstValidationError(error: unknown): string | null {
  if (!(error instanceof ApiError)) return null
  if (!error.errors) return null

  for (const messages of Object.values(error.errors)) {
    if (messages.length > 0) return messages[0]
  }

  return null
}
