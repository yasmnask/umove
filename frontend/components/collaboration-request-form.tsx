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
      <main className="min-h-0 px-5 py-6 sm:px-7 lg:px-9 lg:py-7">
        <div className="mx-auto max-w-[900px]">
          <Link href="/projects" className="inline-flex items-center gap-2 text-[11px] font-semibold text-primary"><ArrowLeft className="size-3.5" /> Kembali ke permintaan</Link>
          <div className="mt-5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-primary">Mulai percakapan profesional</p>
            <h1 className="mt-1.5 font-serif text-[30px] font-bold tracking-[-0.04em] sm:text-[34px]">Ajukan kolaborasi</h1>
            <p className="mt-1.5 max-w-2xl text-[13px] leading-6 text-muted-foreground">Ceritakan kebutuhan usaha dan freelancer yang ingin kamu ajak berdiskusi. Pengajuan ini menyatakan minat, bukan kesepakatan kerja atau transaksi.</p>
          </div>

          {created ? (
            <section className="mt-6 rounded-2xl border border-border bg-card p-6 text-center">
              <CheckCircle2 className="mx-auto size-8 text-primary" />
              <h2 className="mt-3 font-serif text-[20px] font-semibold">Permintaan dikirim</h2>
              <p className="mt-1.5 text-[11px] text-muted-foreground">Membuka detail permintaan…</p>
            </section>
          ) : (
            <form onSubmit={submit} className="mt-6 flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 sm:p-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="flex flex-col gap-1.5 text-[11px] font-semibold">Nama usaha
                  <input required maxLength={100} value={businessName} onChange={(event) => setBusinessName(event.target.value)} className="rounded-xl border border-input bg-card px-3 py-2.5 text-[12px] font-normal outline-none focus:ring-2 focus:ring-ring" />
                </label>
                <label className="flex flex-col gap-1.5 text-[11px] font-semibold">Kategori kebutuhan
                  <select required value={category} onChange={(event) => setCategory(event.target.value)} className="rounded-xl border border-input bg-card px-3 py-2.5 text-[12px] font-normal outline-none focus:ring-2 focus:ring-ring">
                    {serviceCategoryOptions.map((option) => <option key={option.id} value={option.name}>{option.name}</option>)}
                  </select>
                </label>
              </div>
              <label className="flex flex-col gap-1.5 text-[11px] font-semibold">Freelancer tujuan
                <select required value={professionalId} onChange={(event) => setProfessionalId(event.target.value)} className="rounded-xl border border-input bg-card px-3 py-2.5 text-[12px] font-normal outline-none focus:ring-2 focus:ring-ring">
                  <option value="">Pilih freelancer</option>
                  {profiles.map((profile) => <option key={profile.id} value={profile.id}>{profile.name} · {profile.title}</option>)}
                </select>
              </label>
              <label className="flex flex-col gap-1.5 text-[11px] font-semibold">Judul permintaan
                <input required maxLength={120} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Contoh: Diskusi identitas visual untuk produk kopi" className="rounded-xl border border-input bg-card px-3 py-2.5 text-[12px] font-normal outline-none focus:ring-2 focus:ring-ring" />
              </label>
              <label className="flex flex-col gap-1.5 text-[11px] font-semibold">Kebutuhan dan konteks
                <textarea required minLength={20} maxLength={2000} rows={6} value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Jelaskan kondisi usaha, bantuan yang dicari, dan hal yang ingin didiskusikan..." className="resize-y rounded-xl border border-input bg-card px-3 py-2.5 text-[12px] font-normal leading-6 outline-none focus:ring-2 focus:ring-ring" />
                <span className="text-[10px] font-normal text-muted-foreground">{description.length}/2000 karakter</span>
              </label>
              <div className="rounded-xl bg-muted/70 p-3.5 text-[11px] leading-5 text-muted-foreground">Belum ada pembayaran atau kesepakatan otomatis. Tinjau status dan tanggapan sebelum memutuskan langkah berikutnya.</div>
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                <Link href="/projects" className="rounded-full px-3 py-2.5 text-[11px] font-semibold text-muted-foreground">Batal</Link>
                <button type="submit" className="inline-flex items-center gap-2 rounded-full bg-foreground px-4 py-2.5 text-[11px] font-semibold text-background"><Send className="size-3.5" /> Kirim permintaan</button>
              </div>
            </form>
          )}
        </div>
      </main>
    </AuthenticatedShell>
  )
}
