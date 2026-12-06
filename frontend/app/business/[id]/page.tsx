import { PublicBusinessProfile } from '@/components/public-business-profile'

export default async function BusinessPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  return <PublicBusinessProfile businessId={id} />
}
