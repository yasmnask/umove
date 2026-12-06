import { CollaborationRequestDetail } from '@/components/collaboration-requests'

type RequestDetailPageProps = {
  params: Promise<{ id: string }>
}

export default async function RequestDetailPage({ params }: RequestDetailPageProps) {
  const { id } = await params
  return <CollaborationRequestDetail requestId={id} />
}
