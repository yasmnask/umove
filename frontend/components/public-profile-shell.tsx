'use client'

import Link from 'next/link'
import type { ReactNode } from 'react'
import { ArrowLeft, LayoutDashboard, LogIn } from 'lucide-react'
import { dashboardPathForRole } from '@/lib/auth'
import { useAuthUser } from '@/lib/use-auth-user'

export function PublicProfileShell({ children }: { children: ReactNode }) {
  const user = useAuthUser()

  return (
    <div className="min-h-screen bg-[var(--app-page)] text-foreground">
      <header className="border-b border-border/60 bg-card/80 backdrop-blur">
        <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2.5" aria-label="U-MOVE">
            <span className="flex size-8 items-center justify-center rounded-full border border-border bg-card font-serif text-sm font-semibold text-foreground">
              U
            </span>
            <span className="font-serif text-[20px] font-semibold tracking-[-0.02em]">U-MOVE</span>
          </Link>
          <div className="flex items-center gap-2">
            <Link href="/" className="hidden items-center gap-1.5 rounded-full border border-border px-3.5 py-2 text-[11px] font-semibold sm:inline-flex">
              <ArrowLeft className="size-3.5" /> Beranda
            </Link>
            {user ? (
              <Link href={dashboardPathForRole(user.role)} className="inline-flex items-center gap-1.5 rounded-full bg-foreground px-3.5 py-2 text-[11px] font-semibold text-background">
                <LayoutDashboard className="size-3.5" /> Dashboard
              </Link>
            ) : (
              <Link href="/login" className="inline-flex items-center gap-1.5 rounded-full bg-foreground px-3.5 py-2 text-[11px] font-semibold text-background">
                <LogIn className="size-3.5" /> Masuk
              </Link>
            )}
          </div>
        </div>
      </header>
      {children}
    </div>
  )
}
