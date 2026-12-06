'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useState, type ReactNode } from 'react'
import {
  ArrowUpRight,
  ClipboardCheck,
  FileSliders,
  Layers3,
  LayoutDashboard,
  Loader2,
  LogOut,
  Sun,
  UsersRound,
} from 'lucide-react'
import { apiFetch } from '@/lib/api'
import { clearSession, getSession, saveSession, type AuthUser } from '@/lib/auth'

const navigation = [
  { label: 'Ringkasan', shortLabel: 'Ringkasan', href: '/admin', icon: LayoutDashboard },
  { label: 'Akun Pengguna', shortLabel: 'Pengguna', href: '/admin/users', icon: UsersRound },
  { label: 'Assessment', shortLabel: 'Assessment', href: '/admin/assessment', icon: ClipboardCheck },
  { label: 'Aturan Rekomendasi', shortLabel: 'Aturan', href: '/admin/recommendations', icon: FileSliders },
  { label: 'Kategori Layanan', shortLabel: 'Kategori', href: '/admin/categories', icon: Layers3 },
]

function isActive(pathname: string, href: string) {
  return href === '/admin' ? pathname === href : pathname.startsWith(href)
}

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const [user, setUser] = useState<AuthUser | null>(null)
  const [ready, setReady] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)

  useEffect(() => {
    let active = true
    const session = getSession()

    if (!session || session.user.role !== 'admin') {
      clearSession()
      router.replace('/login')
      return () => { active = false }
    }

    setUser(session.user)

    apiFetch<{ user: AuthUser }>('/me')
      .then((data) => {
        if (!active) return
        if (data.user.role !== 'admin') {
          clearSession()
          router.replace('/login')
          return
        }
        saveSession(session.token, data.user)
        setUser(data.user)
      })
      .catch(() => {
        if (!active) return
        clearSession()
        router.replace('/login')
      })
      .finally(() => {
        if (active) setReady(true)
      })

    return () => { active = false }
  }, [router])

  async function logout() {
    setLoggingOut(true)
    try {
      await apiFetch('/logout', { method: 'POST' })
    } catch {
      clearSession()
    } finally {
      clearSession()
      router.replace('/login')
    }
  }

  if (!ready || !user) {
    return <main className="flex min-h-screen items-center justify-center bg-background text-foreground"><div role="status" className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="size-4 animate-spin" />Memeriksa akses admin…</div></main>
  }

  return (
    <main className="min-h-screen bg-[var(--app-page)] p-0 text-foreground lg:p-4">
      <div className="mx-auto flex min-h-screen w-full max-w-[1728px] flex-col overflow-hidden bg-[var(--app-canvas)] lg:min-h-[calc(100vh-2rem)] lg:rounded-[1.5rem] lg:border lg:border-white/70 lg:shadow-[0_28px_80px_-48px_rgba(46,93,150,0.45)]">
        <header className="shrink-0 border-b border-border/35 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4">
            <Link href="/admin" className="flex items-center gap-2.5" aria-label="U-MOVE Admin">
              <span className="flex size-8 items-center justify-center rounded-full border border-border bg-card font-serif text-sm font-semibold text-foreground">
                U
              </span>
              <span className="font-serif text-[20px] font-semibold tracking-[-0.02em]">
                U-MOVE <span className="text-muted-foreground">Admin</span>
              </span>
            </Link>

            <nav className="hidden items-center gap-1.5 md:flex" aria-label="Navigasi Admin">
              {navigation.map(({ label, href }) => {
                const active = isActive(pathname, href)
                return (
                  <Link
                    key={href}
                    href={href}
                    aria-current={active ? 'page' : undefined}
                    className={`rounded-full px-3.5 py-2 text-[12px] font-semibold transition ${
                      active
                        ? 'bg-foreground text-background shadow-sm'
                        : 'bg-secondary/60 text-secondary-foreground hover:bg-secondary'
                    }`}
                  >
                    {label}
                  </Link>
                )
              })}
            </nav>

            <div className="flex items-center gap-1.5">
              <span className="hidden items-center gap-1 rounded-full border border-border/70 bg-card p-1 text-[10px] text-muted-foreground xl:flex">
                <span className="px-2.5 py-1.5">Gelap</span>
                <span className="flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1.5 font-semibold text-secondary-foreground">
                  <Sun className="size-3" />
                  Terang
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-2.5 py-1.5 text-[10px] font-semibold text-secondary-foreground">
                <span className="size-1.5 rounded-full bg-primary" />
                Admin
              </span>
              <span className="flex size-8 items-center justify-center rounded-full bg-secondary text-[11px] font-semibold text-secondary-foreground">
                {user.name.slice(0, 1).toUpperCase()}
              </span>
              <button
                type="button"
                onClick={logout}
                disabled={loggingOut}
                aria-label="Keluar"
                className="flex size-8 items-center justify-center rounded-full bg-secondary/60 text-primary hover:bg-secondary disabled:opacity-60 lg:hidden"
              >
                {loggingOut ? <Loader2 className="size-3.5 animate-spin" /> : <LogOut className="size-3.5" />}
              </button>
            </div>
          </div>

          <nav className="mt-3 flex gap-1.5 overflow-x-auto pb-0.5 md:hidden" aria-label="Navigasi Admin">
            {navigation.map(({ shortLabel, href, icon: Icon }) => {
              const active = isActive(pathname, href)
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? 'page' : undefined}
                  className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold ${
                    active ? 'bg-foreground text-background' : 'bg-secondary/60 text-secondary-foreground'
                  }`}
                >
                  <Icon className="size-3.5" />
                  {shortLabel}
                </Link>
              )
            })}
          </nav>
        </header>

        <div className="flex min-h-0 flex-1">
          <aside className="hidden w-[96px] shrink-0 flex-col items-center py-6 lg:flex">
            <nav className="flex flex-col items-center gap-3.5" aria-label="Navigasi Admin">
              {navigation.map(({ label, href, icon: Icon }) => {
                const active = isActive(pathname, href)
                return (
                  <Link
                    key={href}
                    href={href}
                    aria-label={label}
                    aria-current={active ? 'page' : undefined}
                    title={label}
                    className={`flex size-11 items-center justify-center rounded-full border transition ${
                      active
                        ? 'border-foreground bg-foreground text-background shadow-[0_8px_18px_-12px_rgba(51,64,77,0.85)]'
                        : 'border-border/70 bg-card text-muted-foreground hover:border-border hover:bg-secondary hover:text-foreground'
                    }`}
                  >
                    <Icon className="size-[18px]" />
                  </Link>
                )
              })}
            </nav>

            <div className="mt-auto flex flex-col items-center gap-2.5">
              <Link
                href="/app"
                aria-label="Kembali ke aplikasi UMKM"
                title="Kembali ke aplikasi UMKM"
                className="flex size-11 items-center justify-center rounded-full border border-border/70 bg-card text-muted-foreground hover:border-border hover:bg-secondary hover:text-foreground"
              >
                <ArrowUpRight className="size-[18px]" />
              </Link>
              <button
                type="button"
                onClick={logout}
                disabled={loggingOut}
                aria-label="Keluar"
                title="Keluar"
                className="flex size-11 items-center justify-center rounded-full border border-border/70 bg-card text-muted-foreground hover:border-border hover:bg-secondary hover:text-foreground disabled:opacity-60"
              >
                {loggingOut ? <Loader2 className="size-[18px] animate-spin" /> : <LogOut className="size-[18px]" />}
              </button>
            </div>
          </aside>

          <div className="min-h-0 min-w-0 flex-1 overflow-y-auto">
            <div className="px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-7">{children}</div>
          </div>
        </div>
      </div>
    </main>
  )
}
