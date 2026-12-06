import type { ReactNode } from 'react'
import { AuthGuard } from '@/components/auth-guard'

export default function DiscoverLayout({ children }: { children: ReactNode }) {
  return <AuthGuard allowedRoles={['umkm', 'freelancer']}>{children}</AuthGuard>
}
