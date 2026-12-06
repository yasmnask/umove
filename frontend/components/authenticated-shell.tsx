'use client'

import type { ReactNode } from 'react'
import { AuthSidebar } from '@/components/auth-sidebar'

export function AuthenticatedShell({ children }: { children: ReactNode }) {
  return (
    <main className="min-h-screen bg-background">
      <div className="flex min-h-screen w-full">
        <AuthSidebar />
        <section className="authenticated-content min-w-0 flex-1 bg-background">{children}</section>
      </div>
    </main>
  )
}
