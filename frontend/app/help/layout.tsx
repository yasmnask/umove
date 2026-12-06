import type { ReactNode } from 'react'
import { AuthGuard } from '@/components/auth-guard'

export default function HelpLayout({ children }: { children: ReactNode }) {
  return <AuthGuard allowedRoles={['umkm', 'freelancer']}>{children}</AuthGuard>
}
