import { PublicBusinessProfile } from '@/components/public-business-profile'
import { PublicProfileShell } from '@/components/public-profile-shell'

export default async function BusinessPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  return <PublicProfileShell><PublicBusinessProfile businessId={id} /></PublicProfileShell>
}
