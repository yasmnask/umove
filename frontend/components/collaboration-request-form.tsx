'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState, type FormEvent } from 'react'
import { ArrowLeft, CheckCircle2, Send } from 'lucide-react'
import { AuthenticatedShell } from '@/components/authenticated-shell'
import { getSession } from '@/lib/auth'
import { createCollaborationRequest } from '@/lib/collaboration-requests'
import { getProfessionalProfiles, serviceCategoryOptions, type ProfessionalProfile } from '@/lib/professional-directory'

export function CollaborationRequestForm({ initialProfessionalId = '' }: { initialProfessionalId?: string }) {
  const router = useRouter()
  const [profiles, setProfiles] = useState<ProfessionalProfile[]>([])
  const [professionalId, setProfessionalId] = useState(initialProfessionalId)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState(serviceCategoryOptions[0]?.name ?? '')
  const [businessName, setBusinessName] = useState('')
  const [created, setCreated] = useState(false)

  useEffect(() => {
    const availableProfiles = getProfessionalProfiles()
    setProfiles(availableProfiles)
    if (initialProfessionalId && !availableProfiles.some((profile) => profile.id === initialProfessionalId)) {
      setProfessionalId('')
    }
  }, [initialProfessionalId])

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const professional = profiles.find((profile) => profile.id === professionalId)
    const requesterName = getSession()?.user.name
    if (!professional || !requesterName) return

    const request = createCollaborationRequest({
      title: title.trim(),
      description: description.trim(),
      category,
      requesterName,
      businessName: businessName.trim(),
      professionalId: professional.id,
      professionalName: professional.name,
    })
    setCreated(true)
    router.push(`/projects/${request.id}`)
  }

  return (
    <AuthenticatedShell>
      <main className="min-h-screen bg-muted/35 px-5 py-8 sm:px-8 sm:py-12">
        <div className="mx-auto max-w-3xl">
          <Link href="/projects" className="inline-flex items-center gap-2 text-sm font-semibold text-primary"><ArrowLeft className="size-4" /> Kembali ke permintaan</Link>
          <div className="mt-8">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Mulai percakapan profesional</p>
            <h1 className="mt-2 font-serif text-4xl font-semibold tracking-tight">Ajukan kolaborasi</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">Ceritakan kebutuhan usaha dan freelancer yang ingin kamu ajak berdiskusi. Pengajuan ini menyatakan minat, bukan kesepakatan kerja atau transaksi.</p>
          </div>

          {created ? (
            <section className="mt-8 rounded-3xl border border-border bg-background p-8 text-center">
              <CheckCircle2 className="mx-auto size-10 text-primary" />
              <h2 className="mt-4 font-serif text-2xl font-semibold">Permintaan dikirim</h2>
              <p className="mt-2 text-sm text-muted-foreground">Membuka detail permintaan…</p>
            </section>
          ) : (
            <form onSubmit={submit} className="mt-8 flex flex-col gap-5 rounded-3xl border border-border bg-background p-6 sm:p-8">
              <label className="flex flex-col gap-2 text-sm font-medium">Nama usaha
                <input required maxLength={100} value={businessName} onChange={(event) => setBusinessName(event.target.value)} className="rounded-xl border border-input bg-background px-3 py-3 text-sm font-normal outline-none focus:ring-2 focus:ring-ring" />
              </label>
              <label className="flex flex-col gap-2 text-sm font-medium">Freelancer tujuan
                <select required value={professionalId} onChange={(event) => setProfessionalId(event.target.value)} className="rounded-xl border border-input bg-background px-3 py-3 text-sm font-normal outline-none focus:ring-2 focus:ring-ring">
                  <option value="">Pilih freelancer</option>
                  {profiles.map((profile) => <option key={profile.id} value={profile.id}>{profile.name} · {profile.title}</option>)}
                </select>
              </label>
              <label className="flex flex-col gap-2 text-sm font-medium">Kategori kebutuhan
                <select required value={category} onChange={(event) => setCategory(event.target.value)} className="rounded-xl border border-input bg-background px-3 py-3 text-sm font-normal outline-none focus:ring-2 focus:ring-ring">
                  {serviceCategoryOptions.map((option) => <option key={option.id} value={option.name}>{option.name}</option>)}
                </select>
              </label>
              <label className="flex flex-col gap-2 text-sm font-medium">Judul permintaan
                <input required maxLength={120} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Contoh: Diskusi identitas visual untuk produk kopi" className="rounded-xl border border-input bg-background px-3 py-3 text-sm font-normal outline-none focus:ring-2 focus:ring-ring" />
              </label>
              <label className="flex flex-col gap-2 text-sm font-medium">Kebutuhan dan konteks
                <textarea required minLength={20} maxLength={2000} rows={6} value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Jelaskan kondisi usaha, bantuan yang dicari, dan hal yang ingin didiskusikan..." className="resize-y rounded-xl border border-input bg-background px-3 py-3 text-sm font-normal leading-6 outline-none focus:ring-2 focus:ring-ring" />
                <span className="text-xs font-normal text-muted-foreground">{description.length}/2000 karakter</span>
              </label>
              <div className="rounded-2xl bg-muted p-4 text-sm leading-6 text-muted-foreground">Belum ada pembayaran atau kesepakatan otomatis. Tinjau status dan tanggapan sebelum memutuskan langkah berikutnya.</div>
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
                <Link href="/projects" className="rounded-xl px-3 py-2.5 text-sm font-semibold text-muted-foreground">Batal</Link>
                <button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground"><Send className="size-4" /> Kirim permintaan</button>
              </div>
            </form>
          )}
        </div>
      </main>
    </AuthenticatedShell>
  )
}
