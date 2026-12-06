import { ProfessionalProfileView } from '@/components/professional-profile'
import { PublicProfileShell } from '@/components/public-profile-shell'

export default async function ProfessionalPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <PublicProfileShell><ProfessionalProfileView profileId={id} /></PublicProfileShell>
}
