'use client'

import Link from 'next/link'
import type { ReactNode } from 'react'
import { ArrowLeft, LayoutDashboard, LogIn, Store } from 'lucide-react'
import { dashboardPathForRole } from '@/lib/auth'
import { useAuthUser } from '@/lib/use-auth-user'

export function PublicProfileShell({ children }: { children: ReactNode }) {
  const user = useAuthUser()

  return (
    <div className="min-h-screen bg-muted/35">
      <header className="border-b border-border bg-background">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Store className="size-4" />
            </span>
            <span className="font-serif text-lg font-semibold">UMKM Growth</span>
          </Link>
          <div className="flex items-center gap-2">
            <Link href="/" className="hidden items-center gap-1.5 rounded-xl border border-border px-3 py-2 text-xs font-semibold sm:inline-flex">
              <ArrowLeft className="size-3.5" /> Beranda
            </Link>
            {user ? (
              <Link href={dashboardPathForRole(user.role)} className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground">
                <LayoutDashboard className="size-3.5" /> Dashboard
              </Link>
            ) : (
              <Link href="/login" className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground">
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
