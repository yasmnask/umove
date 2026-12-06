import { redirect } from 'next/navigation'

export default function NeedsPage() {
  redirect('/discover?type=need')
}
