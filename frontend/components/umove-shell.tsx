'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import type { ReactNode } from 'react'
import {
  Bell,
  ClipboardCheck,
  Compass,
  Handshake,
  Home,
  Lightbulb,
  LogOut,
  Settings,
  Sun,
  UserRound,
} from 'lucide-react'
import { clearSession, profilePathForUser, userInitials } from '@/lib/auth'
import { useAuthUser } from '@/lib/use-auth-user'

const railNavigation = [
  { label: 'Ringkasan', href: '/app', icon: Home },
  { label: 'Analisis', href: '/business/assessment', icon: ClipboardCheck },
  { label: 'Rekomendasi', href: '/business/recommendations', icon: Lightbulb },
  { label: 'Temukan', href: '/discover', icon: Compass },
  { label: 'Kolaborasi', href: '/projects', icon: Handshake },
]

const mainNavigation = [
  { label: 'Ringkasan', href: '/app' },
  { label: 'Analisis', href: '/business/assessment' },
  { label: 'Rekomendasi', href: '/business/recommendations' },
]

const profileNavigation = [
  { label: 'Ringkasan', href: '/app' },
  { label: 'Analisis', href: '/business/assessment' },
  { label: 'Temukan', href: '/discover' },
]

function isActive(pathname: string, href: string) {
  return href === '/app' ? pathname === '/app' : pathname.startsWith(href)
}

function Logo() {
  return (
    <Link href="/app" className="flex items-center gap-3" aria-label="U-MOVE">
      <span className="flex size-9 items-center justify-center rounded-full border border-border bg-background font-serif text-sm font-semibold text-foreground">
        U
      </span>
      <span className="font-serif text-[22px] font-semibold tracking-[-0.02em] text-foreground">U-MOVE</span>
    </Link>
  )
}

export function UMoveShell({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const user = useAuthUser()
  const navigation = pathname.startsWith('/business/profile') ? profileNavigation : mainNavigation
  const profileHref = user ? profilePathForUser(user) : '/login'

  function logout() {
    clearSession()
    router.push('/login')
  }

  return (
    <main className="min-h-screen bg-[var(--app-page)] p-0 text-foreground lg:p-6">
      <div className="mx-auto flex min-h-screen w-full max-w-[1440px] flex-col overflow-hidden bg-[var(--app-canvas)] lg:min-h-[calc(100vh-3rem)] lg:rounded-[2rem] lg:border lg:border-white/70 lg:shadow-[0_28px_80px_-42px_rgba(29,58,95,0.45)]">
        <header className="shrink-0 border-b border-border/35 px-5 py-4 sm:px-7 lg:px-10 lg:py-6">
          <div className="flex items-center justify-between gap-4 lg:pl-[84px]">
            <Logo />

            <nav className="hidden items-center gap-2 md:flex" aria-label="Navigasi utama">
              {navigation.map(({ label, href }) => {
                const active = isActive(pathname, href)
                return (
                  <Link
                    key={href}
                    href={href}
                    aria-current={active ? 'page' : undefined}
                    className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${
                      active
                        ? 'bg-primary text-primary-foreground shadow-sm'
                        : 'bg-secondary/70 text-secondary-foreground hover:bg-secondary'
                    }`}
                  >
                    {label}
                  </Link>
                )
              })}
            </nav>

            <div className="flex items-center gap-2">
              <span className="hidden items-center gap-2 rounded-full bg-card px-2 py-1.5 text-xs text-muted-foreground shadow-sm xl:flex">
                <span className="pl-1.5">Gelap</span>
                <span className="flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5 font-semibold text-foreground">
                  <Sun className="size-3.5" />
                  Terang
                </span>
              </span>
              <button
                type="button"
                aria-label="Notifikasi"
                className="flex size-9 items-center justify-center rounded-full bg-secondary/70 text-primary hover:bg-secondary"
              >
                <Bell className="size-4" />
              </button>
              <Link
                href={profileHref}
                aria-label="Buka profil"
                className="flex size-9 items-center justify-center rounded-full bg-accent text-xs font-semibold text-accent-foreground"
              >
                {user ? userInitials(user.name) : '...'}
              </Link>
              <button
                type="button"
                onClick={logout}
                aria-label="Keluar"
                className="flex size-9 items-center justify-center rounded-full bg-secondary/70 text-primary hover:bg-secondary lg:hidden"
              >
                <LogOut className="size-4" />
              </button>
            </div>
          </div>

          <nav className="mt-4 flex gap-2 overflow-x-auto pb-0.5 md:hidden" aria-label="Navigasi utama">
            {navigation.map(({ label, href }) => {
              const active = isActive(pathname, href)
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? 'page' : undefined}
                  className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold ${
                    active ? 'bg-primary text-primary-foreground' : 'bg-secondary/70 text-secondary-foreground'
                  }`}
                >
                  {label}
                </Link>
              )
            })}
          </nav>
        </header>

        <div className="flex min-h-0 flex-1">
          <aside className="hidden w-[84px] shrink-0 flex-col items-center border-r border-border/45 bg-white/25 py-6 lg:flex">
            <nav className="flex flex-col items-center gap-2" aria-label="Navigasi ruang kerja">
              {railNavigation.map(({ label, href, icon: Icon }) => {
                const active = isActive(pathname, href)
                return (
                  <Link
                    key={href}
                    href={href}
                    aria-label={label}
                    aria-current={active ? 'page' : undefined}
                    title={label}
                    className={`flex size-11 items-center justify-center rounded-2xl transition ${
                      active
                        ? 'bg-primary text-primary-foreground shadow-[0_10px_22px_-12px_rgba(29,58,95,0.8)]'
                        : 'bg-white/70 text-muted-foreground hover:bg-secondary hover:text-primary'
                    }`}
                  >
                    <Icon className="size-[18px]" />
                  </Link>
                )
              })}
              <Link
                href="/business/profile"
                aria-label="Profil usaha"
                title="Profil usaha"
                aria-current={pathname.startsWith('/business/profile') ? 'page' : undefined}
                className={`flex size-11 items-center justify-center rounded-2xl transition ${
                  pathname.startsWith('/business/profile')
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-white/70 text-muted-foreground hover:bg-secondary hover:text-primary'
                }`}
              >
                <UserRound className="size-[18px]" />
              </Link>
            </nav>

            <div className="mt-auto flex flex-col items-center gap-2">
              <Link
                href="/settings"
                aria-label="Pengaturan"
                title="Pengaturan"
                className="flex size-11 items-center justify-center rounded-2xl bg-white/70 text-muted-foreground hover:bg-secondary hover:text-primary"
              >
                <Settings className="size-[18px]" />
              </Link>
              <button
                type="button"
                onClick={logout}
                aria-label="Keluar"
                title="Keluar"
                className="flex size-11 items-center justify-center rounded-2xl bg-white/70 text-muted-foreground hover:bg-secondary hover:text-primary"
              >
                <LogOut className="size-[18px]" />
              </button>
            </div>
          </aside>

          <div className="min-h-0 min-w-0 flex-1 overflow-y-auto">{children}</div>
        </div>
      </div>
    </main>
  )
}
