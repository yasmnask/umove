import type { ReactNode } from 'react'
import { PublicProfileShell } from '@/components/public-profile-shell'

export default function BusinessDetailLayout({ children }: { children: ReactNode }) {
  return <PublicProfileShell>{children}</PublicProfileShell>
}
