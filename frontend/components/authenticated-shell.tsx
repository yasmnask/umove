'use client'

import type { ReactNode } from 'react'
import { UMoveShell } from '@/components/umove-shell'

export function AuthenticatedShell({ children }: { children: ReactNode }) {
  return (
    <UMoveShell>
      <div className="authenticated-content min-w-0">{children}</div>
    </UMoveShell>
  )
}
