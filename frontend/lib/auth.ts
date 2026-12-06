export type AuthUserRole = 'admin' | 'umkm' | 'freelancer'

export type AuthUser = {
  id: number
  name: string
  email: string
  role: AuthUserRole
  status: string
  phone?: string | null
  avatar_path?: string | null
}

export type AuthSession = {
  token: string
  user: AuthUser
}

const tokenKey = 'umove-auth-token'
const userKey = 'umove-auth-user'

export const AUTH_CHANGE_EVENT = 'umove-auth-change'

function notifyAuthChange() {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT))
}

export function getToken(): string | null {
  if (typeof window === 'undefined') return null
  return window.localStorage.getItem(tokenKey) ?? window.sessionStorage.getItem(tokenKey)
}

export function saveSession(token: string, user: AuthUser, remember?: boolean) {
  if (typeof window === 'undefined') return

  const useLocalStorage = remember ?? window.localStorage.getItem(tokenKey) !== null
  const target = useLocalStorage ? window.localStorage : window.sessionStorage
  const other = useLocalStorage ? window.sessionStorage : window.localStorage

  other.removeItem(tokenKey)
  other.removeItem(userKey)
  target.setItem(tokenKey, token)
  target.setItem(userKey, JSON.stringify(user))
  notifyAuthChange()
}

export function getSession(): AuthSession | null {
  if (typeof window === 'undefined') return null

  const storage = window.localStorage.getItem(tokenKey) !== null ? window.localStorage : window.sessionStorage
  const token = storage.getItem(tokenKey)
  const rawUser = storage.getItem(userKey)
  if (!token || !rawUser) return null

  try {
    const user = JSON.parse(rawUser) as AuthUser
    if (!user || typeof user.id !== 'number' || !user.email || !user.role) return null
    return { token, user }
  } catch {
    return null
  }
}

export function clearSession() {
  if (typeof window === 'undefined') return
  window.localStorage.removeItem(tokenKey)
  window.localStorage.removeItem(userKey)
  window.sessionStorage.removeItem(tokenKey)
  window.sessionStorage.removeItem(userKey)
  notifyAuthChange()
}

export function updateSessionUser(patch: Partial<AuthUser>) {
  const session = getSession()
  if (!session) return
  saveSession(session.token, { ...session.user, ...patch })
}

export function dashboardPathForRole(role: AuthUserRole) {
  if (role === 'admin') return '/admin'
  if (role === 'freelancer') return '/discover'
  return '/app'
}

export function safeNextPath(value: string | null | undefined, role: AuthUserRole) {
  if (!value || !value.startsWith('/') || value.startsWith('//')) {
    return dashboardPathForRole(role)
  }

  if (value === '/login' || value.startsWith('/login?') || value === '/register' || value.startsWith('/register?')) {
    return dashboardPathForRole(role)
  }

  return value
}

export function roleLabel(role: AuthUserRole) {
  if (role === 'admin') return 'Admin'
  if (role === 'freelancer') return 'Freelancer'
  return 'UMKM'
}

export function userInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  return parts.slice(0, 2).map((part) => part[0]?.toUpperCase() ?? '').join('')
}

export function profilePathForUser(user: Pick<AuthUser, 'id' | 'role'>) {
  if (user.role === 'admin') return '/admin'
  if (user.role === 'freelancer') return '/professionals/me/edit'
  return '/business/profile'
}
