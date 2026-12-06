'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import type { ReactNode } from 'react'
import {
  BarChart3,
  Bell,
  Briefcase,
  Compass,
  FileText,
  Home,
  Lightbulb,
  LogOut,
  Settings,
  Sun,
  UserRound,
} from 'lucide-react'
import { clearSession, profilePathForUser, userInitials } from '@/lib/auth'
import { useAuthUser } from '@/lib/use-auth-user'

const umkmMainNavigation = [
  { label: 'Ringkasan', href: '/app' },
  { label: 'Analisis', href: '/business/assessment' },
  { label: 'Rekomendasi', href: '/business/recommendations' },
  { label: 'Temukan', href: '/discover' },
  { label: 'Kolaborasi', href: '/projects' },
]

const freelancerNavigation = [
  { label: 'Profil & Layanan', href: '/professionals/me/edit' },
  { label: 'Temukan', href: '/discover' },
  { label: 'Permintaan Masuk', href: '/projects' },
]

const umkmRailNavigation = [
  { label: 'Ringkasan', href: '/app', icon: Home },
  { label: 'Analisis', href: '/business/assessment', icon: BarChart3 },
  { label: 'Rekomendasi', href: '/business/recommendations', icon: Lightbulb },
  { label: 'Temukan', href: '/discover', icon: Compass },
  { label: 'Kolaborasi', href: '/projects', icon: Briefcase },
]

const freelancerRailNavigation = [
  { label: 'Profil & Layanan', href: '/professionals/me/edit', icon: UserRound },
  { label: 'Temukan', href: '/discover', icon: Compass },
  { label: 'Permintaan Masuk', href: '/projects', icon: Briefcase },
]

function isActive(pathname: string, href: string) {
  if (href === '/app') return pathname === '/app'
  if (href === '/professionals/me/edit') return pathname === '/professionals/me/edit' || pathname.startsWith('/professionals/me')
  return pathname.startsWith(href)
}

function Logo({ role }: { role: 'umkm' | 'freelancer' }) {
  return (
    <Link href={role === 'freelancer' ? '/discover' : '/app'} className="flex items-center gap-2.5" aria-label="U-MOVE">
      <span className="flex size-8 items-center justify-center rounded-full border border-border bg-card font-serif text-sm font-semibold text-foreground">
        U
      </span>
      <span className="font-serif text-[20px] font-semibold tracking-[-0.02em] text-foreground">
        U-MOVE{role === 'freelancer' ? ' Freelancer' : ''}
      </span>
    </Link>
  )
}

function ThemeControl() {
  return (
    <span className="hidden items-center gap-1 rounded-full border border-border/70 bg-card p-1 text-[10px] text-muted-foreground xl:flex">
      <span className="px-2.5 py-1.5">Gelap</span>
      <span className="flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1.5 font-semibold text-secondary-foreground">
        <Sun className="size-3" />
        Terang
      </span>
    </span>
  )
}

export function UMoveShell({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const user = useAuthUser()
  const isFreelancer = user?.role === 'freelancer'
  const navigation = isFreelancer ? freelancerNavigation : umkmMainNavigation
  const railNavigation = isFreelancer ? freelancerRailNavigation : umkmRailNavigation
  const profileHref = user ? profilePathForUser(user) : '/login'

  function logout() {
    clearSession()
    router.push('/login')
  }

  return (
    <main className="min-h-screen bg-[var(--app-page)] p-0 text-foreground lg:p-4">
      <div className="mx-auto flex min-h-screen w-full max-w-[1728px] flex-col overflow-hidden bg-[var(--app-canvas)] lg:min-h-[calc(100vh-2rem)] lg:rounded-[1.5rem] lg:border lg:border-white/70 lg:shadow-[0_28px_80px_-48px_rgba(46,93,150,0.45)]">
        <header className="shrink-0 border-b border-border/35 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4">
            <Logo role={isFreelancer ? 'freelancer' : 'umkm'} />

            <nav className="hidden items-center gap-1.5 md:flex" aria-label="Navigasi utama">
              {navigation.map(({ label, href }) => {
                const active = isActive(pathname, href)
                return (
                  <Link
                    key={href}
                    href={href}
                    aria-current={active ? 'page' : undefined}
                    className={`rounded-full px-4 py-2 text-[13px] font-semibold transition ${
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
              <ThemeControl />
              <button
                type="button"
                aria-label="Notifikasi"
                className="flex size-8 items-center justify-center rounded-full bg-secondary/60 text-primary hover:bg-secondary"
              >
                <Bell className="size-3.5" />
              </button>
              <Link
                href={profileHref}
                aria-label="Buka profil"
                className="flex size-8 items-center justify-center rounded-full bg-secondary text-[11px] font-semibold text-secondary-foreground"
              >
                {user ? userInitials(user.name) : '...'}
              </Link>
              <button
                type="button"
                onClick={logout}
                aria-label="Keluar"
                className="flex size-8 items-center justify-center rounded-full bg-secondary/60 text-primary hover:bg-secondary lg:hidden"
              >
                <LogOut className="size-3.5" />
              </button>
            </div>
          </div>

          <nav className="mt-3 flex gap-1.5 overflow-x-auto pb-0.5 md:hidden" aria-label="Navigasi utama">
            {navigation.map(({ label, href }) => {
              const active = isActive(pathname, href)
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? 'page' : undefined}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-[11px] font-semibold ${
                    active ? 'bg-foreground text-background' : 'bg-secondary/60 text-secondary-foreground'
                  }`}
                >
                  {label}
                </Link>
              )
            })}
          </nav>
        </header>

        <div className="flex min-h-0 flex-1">
          <aside className="hidden w-[96px] shrink-0 flex-col items-center py-6 lg:flex">
            <nav className="flex flex-col items-center gap-3.5" aria-label="Navigasi ruang kerja">
              {railNavigation.map(({ label, href, icon: Icon }) => {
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
              {!isFreelancer && (
                <Link
                  href="/business/profile"
                  aria-label="Profil usaha"
                  title="Profil usaha"
                  aria-current={pathname.startsWith('/business/profile') ? 'page' : undefined}
                  className={`flex size-11 items-center justify-center rounded-full border transition ${
                    pathname.startsWith('/business/profile')
                      ? 'border-foreground bg-foreground text-background'
                      : 'border-border/70 bg-card text-muted-foreground hover:border-border hover:bg-secondary hover:text-foreground'
                  }`}
                >
                  <FileText className="size-[18px]" />
                </Link>
              )}
            </nav>

            <div className="mt-auto flex flex-col items-center gap-2.5">
              {!isFreelancer && (
                <Link
                  href="/settings"
                  aria-label="Pengaturan"
                  title="Pengaturan"
                  className="flex size-11 items-center justify-center rounded-full border border-border/70 bg-card text-muted-foreground hover:border-border hover:bg-secondary hover:text-foreground"
                >
                  <Settings className="size-[18px]" />
                </Link>
              )}
              <button
                type="button"
                onClick={logout}
                aria-label="Keluar"
                title="Keluar"
                className="flex size-11 items-center justify-center rounded-full border border-border/70 bg-card text-muted-foreground hover:border-border hover:bg-secondary hover:text-foreground"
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
