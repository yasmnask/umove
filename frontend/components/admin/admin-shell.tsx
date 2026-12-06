'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useState, type ReactNode } from 'react'
import { ArrowUpRight, ClipboardCheck, FileSliders, Layers3, LayoutDashboard, Loader2, LogOut, ShieldCheck, Store, UsersRound } from 'lucide-react'
import { apiFetch } from '@/lib/api'
import { clearSession, getSession, saveSession, type AuthUser } from '@/lib/auth'

const navigation = [
  { label: 'Ringkasan', href: '/admin', icon: LayoutDashboard },
  { label: 'Akun pengguna', href: '/admin/users', icon: UsersRound },
  { label: 'Assessment', href: '/admin/assessment', icon: ClipboardCheck },
  { label: 'Aturan rekomendasi', href: '/admin/recommendations', icon: FileSliders },
  { label: 'Kategori layanan', href: '/admin/categories', icon: Layers3 },
]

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
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto flex min-h-screen max-w-[1600px]">
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-border/70 bg-card px-5 py-6 lg:flex">
          <Link href="/admin" className="flex items-center gap-2.5" aria-label="U-MOVE Admin">
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground"><Store className="size-[18px]" /></span>
            <span><span className="block font-serif text-lg font-semibold leading-none">U-MOVE</span><span className="mt-1 block text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">Admin workspace</span></span>
          </Link>
          <nav className="mt-10 flex flex-col gap-1" aria-label="Navigasi Admin">
            {navigation.map(({ label, href, icon: Icon }) => {
              const active = href === '/admin' ? pathname === href : pathname.startsWith(href)
              return <Link key={href} href={href} aria-current={active ? 'page' : undefined} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm ${active ? 'bg-secondary font-semibold text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`}><Icon className="size-4" />{label}</Link>
            })}
          </nav>
          <div className="mt-auto flex flex-col gap-4 border-t border-border pt-5">
            <div className="rounded-xl border border-primary/15 bg-secondary/60 p-3.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-primary"><ShieldCheck className="size-4" />Akses admin aktif</div>
              <p className="mt-2 truncate text-xs font-medium text-foreground">{user.name}</p>
              <p className="mt-0.5 truncate text-xs text-muted-foreground">{user.email}</p>
              <button type="button" onClick={logout} disabled={loggingOut} className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-muted-foreground hover:text-foreground disabled:opacity-60">{loggingOut ? <Loader2 className="size-3.5 animate-spin" /> : <LogOut className="size-3.5" />}{loggingOut ? 'Keluar…' : 'Keluar'}</button>
            </div>
            <Link href="/app" className="flex items-center justify-between rounded-lg px-3 py-2 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground"><span>Kembali ke aplikasi UMKM</span><ArrowUpRight className="size-3.5" /></Link>
          </div>
        </aside>

        <section className="min-w-0 flex-1">
          <header className="sticky top-0 z-10 border-b border-border/70 bg-background/95 px-4 py-3 backdrop-blur sm:px-7 lg:px-10">
            <div className="flex items-center justify-between gap-4">
              <Link href="/admin" className="flex items-center gap-2.5 lg:hidden"><span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground"><Store className="size-4" /></span><span className="font-serif text-base font-semibold">Admin U-MOVE</span></Link>
              <p className="hidden text-sm font-medium sm:block">Ruang pengelolaan</p>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-secondary px-3 py-1.5 text-xs font-semibold text-primary"><span className="size-1.5 rounded-full bg-primary" />Admin</span>
                <button type="button" onClick={logout} disabled={loggingOut} className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs font-semibold text-muted-foreground hover:bg-muted hover:text-foreground lg:hidden"><LogOut className="size-3.5" />Keluar</button>
              </div>
            </div>
            <nav className="mt-3 flex flex-wrap gap-1 pb-1 lg:hidden" aria-label="Navigasi Admin mobile">
              {navigation.map(({ label, href, icon: Icon }) => {
                const active = href === '/admin' ? pathname === href : pathname.startsWith(href)
                return <Link key={href} href={href} aria-current={active ? 'page' : undefined} className={`flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium ${active ? 'bg-secondary text-primary' : 'text-muted-foreground hover:bg-muted'}`}><Icon className="size-3.5" />{label}</Link>
              })}
            </nav>
          </header>

          <div className="mx-auto max-w-6xl px-4 py-6 sm:px-7 sm:py-8 lg:px-10 lg:py-10">{children}</div>
        </section>
      </div>
    </main>
  )
}
