import type { ReactNode } from 'react'
import { AuthGuard } from '@/components/auth-guard'

export default function AssessmentLayout({ children }: { children: ReactNode }) {
  return <AuthGuard allowedRoles={['umkm']}>{children}</AuthGuard>
}
