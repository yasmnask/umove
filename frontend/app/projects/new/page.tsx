import { CollaborationRequestForm } from '@/components/collaboration-request-form'

type NewRequestPageProps = {
  searchParams: Promise<{ professional?: string }>
}

export default async function NewRequestPage({ searchParams }: NewRequestPageProps) {
  const { professional = '' } = await searchParams
  return <CollaborationRequestForm initialProfessionalId={professional} />
}
