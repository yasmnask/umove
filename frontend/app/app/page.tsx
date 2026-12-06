'use client'

import { DashboardOverview } from '@/components/dashboard-overview'
import { UMoveShell } from '@/components/umove-shell'
import { useAuthUser } from '@/lib/use-auth-user'

export default function AppPage() {
  const user = useAuthUser()

  return (
    <UMoveShell>
      <DashboardOverview user={user} />
    </UMoveShell>
  )
}
