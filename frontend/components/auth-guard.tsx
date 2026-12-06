'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { Loader2, RefreshCw, ShieldAlert } from 'lucide-react'
import { ApiError, apiFetch } from '@/lib/api'
import {
  clearSession,
  dashboardPathForRole,
  getSession,
  saveSession,
  type AuthUser,
  type AuthUserRole,
} from '@/lib/auth'

type GuardStatus = 'checking' | 'ready' | 'error'

export function AuthGuard({
  allowedRoles,
  children,
}: {
  allowedRoles: AuthUserRole[]
  children: ReactNode
}) {
  const router = useRouter()
  const pathname = usePathname()
  const [status, setStatus] = useState<GuardStatus>('checking')
  const [message, setMessage] = useState('')
  const [attempt, setAttempt] = useState(0)
  const rolesKey = allowedRoles.join('|')

  useEffect(() => {
    let active = true
    const roles = rolesKey.split('|').filter(Boolean) as AuthUserRole[]
    const loginPath = `/login?next=${encodeURIComponent(pathname)}`
    const session = getSession()

    setStatus('checking')
    setMessage('')

    if (!session) {
      router.replace(loginPath)
      return () => {
        active = false
      }
    }

    if (!roles.includes(session.user.role)) {
      router.replace(dashboardPathForRole(session.user.role))
      return () => {
        active = false
      }
    }

    apiFetch<{ user: AuthUser }>('/me')
      .then((data) => {
        if (!active) return

        if (data.user.status !== 'active') {
          clearSession()
          router.replace('/login?reason=inactive')
          return
        }

        if (!roles.includes(data.user.role)) {
          saveSession(session.token, data.user)
          router.replace(dashboardPathForRole(data.user.role))
          return
        }

        saveSession(session.token, data.user)
        setStatus('ready')
      })
      .catch((error) => {
        if (!active) return

        if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
          clearSession()
          router.replace(loginPath)
          return
        }

        setStatus('error')
        setMessage('Sesi belum dapat diverifikasi. Periksa koneksi ke server lalu coba lagi.')
      })

    return () => {
      active = false
    }
  }, [attempt, pathname, rolesKey, router])

  if (status === 'error') {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background px-5 py-10 text-foreground">
        <section className="w-full max-w-md rounded-3xl border border-border bg-card p-7 text-center shadow-sm">
          <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-secondary text-primary">
            <ShieldAlert className="size-6" />
          </span>
          <h1 className="mt-5 font-serif text-2xl font-semibold">Sesi belum dapat diverifikasi</h1>
          <p role="alert" className="mt-3 text-sm leading-6 text-muted-foreground">
            {message}
          </p>
          <button
            type="button"
            onClick={() => setAttempt((value) => value + 1)}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground"
          >
            <RefreshCw className="size-4" />
            Coba lagi
          </button>
        </section>
      </main>
    )
  }

  if (status !== 'ready') {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background text-foreground">
        <div role="status" className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" />
          Memeriksa sesi pengguna...
        </div>
      </main>
    )
  }

  return <>{children}</>
}
