'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ClipboardCheck, HelpCircle, LayoutDashboard, Search, Settings, Sparkles, UserRound, Users } from 'lucide-react'
import { profilePathForUser, roleLabel, userInitials } from '@/lib/auth'
import { useAuthUser } from '@/lib/use-auth-user'

const umkmNavigation = [
  { label: 'Ringkasan', href: '/app', icon: LayoutDashboard },
  { label: 'Penilaian usaha saya', href: '/business/assessment', icon: ClipboardCheck },
  { label: 'Rekomendasi', href: '/business/recommendations', icon: Sparkles },
  { label: 'Temukan', href: '/discover', icon: Search },
  { label: 'Kolaborasi', href: '/projects', icon: Users },
]

export function AuthSidebar() {
  const pathname = usePathname()
  const user = useAuthUser()
  const navigation = user?.role === 'freelancer'
    ? [
        { label: 'Temukan', href: '/discover', icon: Search },
        { label: 'Kolaborasi', href: '/projects', icon: Users },
        { label: 'Profil profesional', href: profilePathForUser(user), icon: UserRound },
      ]
    : umkmNavigation
  const profileHref = user ? profilePathForUser(user) : '/settings'

  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-border/70 bg-card px-5 py-6 lg:flex">
      <Link href="/" className="flex items-center gap-2.5">
        <span className="flex size-8 items-center justify-center rounded-full border border-border bg-card font-serif text-sm font-semibold">
          U
        </span>
        <span className="font-serif text-[20px] font-semibold tracking-[-0.02em]">U-MOVE</span>
      </Link>

      <nav className="mt-12 flex flex-col gap-1" aria-label="Navigasi utama">
        {navigation.map(({ label, href, icon: Icon }) => {
          const active = href === '/app' ? pathname === '/app' : pathname.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? 'page' : undefined}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm ${active ? 'bg-[#ede5eb] font-medium text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`}
            >
              <Icon className="size-4" />
              {label}
            </Link>
          )
        })}
      </nav>

      <div className="mt-auto border-t border-border pt-5" aria-label="Dukungan dan akun">
        <nav className="flex flex-col gap-1" aria-label="Dukungan">
          <Link href="/help" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted-foreground hover:bg-secondary hover:text-primary">
            <HelpCircle className="size-4" />
            Pusat bantuan
          </Link>
          <Link href="/settings" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted-foreground hover:bg-secondary hover:text-primary">
            <Settings className="size-4" />
            Pengaturan
          </Link>
        </nav>
        <Link href={profileHref} className="mt-4 flex items-center gap-3 rounded-xl border border-border bg-card p-3 shadow-sm hover:border-primary/25 hover:bg-secondary/40">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-semibold text-accent-foreground">
            {user ? userInitials(user.name) : '...'}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-xs font-semibold text-foreground">{user?.name ?? 'Memuat akun...'}</span>
            <span className="block truncate text-[10px] text-muted-foreground">{user ? roleLabel(user.role) : 'Sesi pengguna'}</span>
          </span>
        </Link>
      </div>
    </aside>
  )
}
