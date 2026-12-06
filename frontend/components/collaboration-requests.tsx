'use client'

import Link from 'next/link'
import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { ArrowLeft, ArrowRight, MessageCircle, Send } from 'lucide-react'
import { AuthenticatedShell } from '@/components/authenticated-shell'
import {
  collaborationStatusOptions,
  getCollaborationRequests,
  subscribeToCollaborationRequests,
  updateCollaborationRequest,
  type CollaborationRequest,
  type CollaborationStatus,
} from '@/lib/collaboration-requests'
import { getProfessionalProfiles, type ProfessionalProfile } from '@/lib/professional-directory'

function useCollaborationRequests() {
  const [requests, setRequests] = useState<CollaborationRequest[]>([])
  const [ready, setReady] = useState(false)
  const refresh = useCallback(() => {
    setRequests(getCollaborationRequests())
    setReady(true)
  }, [])

  useEffect(() => {
    refresh()
    return subscribeToCollaborationRequests(refresh)
  }, [refresh])

  return { requests, ready }
}

function StatusBadge({ status }: { status: CollaborationStatus }) {
  const tone = status === 'Menunggu tanggapan'
    ? 'bg-secondary text-primary'
    : status === 'Bersedia berdiskusi'
      ? 'bg-accent text-accent-foreground'
      : 'bg-muted text-muted-foreground'

  return <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold ${tone}`}>{status}</span>
}

export function CollaborationRequestList() {
  const { requests } = useCollaborationRequests()
  const [view, setView] = useState<'sent' | 'received'>('sent')
  const [profiles, setProfiles] = useState<ProfessionalProfile[]>([])
  const [activeProfessionalId, setActiveProfessionalId] = useState('')

  useEffect(() => {
    const availableProfiles = getProfessionalProfiles()
    setProfiles(availableProfiles)
    setActiveProfessionalId(availableProfiles[0]?.id ?? '')
  }, [])

  const visibleRequests = view === 'sent'
    ? requests
    : requests.filter((request) => request.professionalId === activeProfessionalId)

  return (
    <AuthenticatedShell>
      <main className="min-h-0 px-5 py-6 sm:px-7 lg:px-9 lg:py-7">
        <div className="mx-auto max-w-[1180px]">
          <Link href="/app" className="inline-flex items-center gap-2 text-[11px] font-semibold text-primary"><ArrowLeft className="size-3.5" /> Kembali ke ringkasan</Link>
          <div className="mt-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-primary">Ruang kolaborasi</p>
              <h1 className="mt-1.5 font-serif text-[30px] font-bold tracking-[-0.04em] sm:text-[34px]">Permintaan kolaborasi</h1>
              <p className="mt-1.5 max-w-2xl text-[13px] leading-6 text-muted-foreground">Sampaikan minat, lihat status, dan baca tanggapan. Pengajuan belum berarti pekerjaan telah disepakati.</p>
            </div>
            <Link href="/projects/new" className="inline-flex items-center justify-center gap-2 rounded-full bg-foreground px-4 py-2.5 text-[11px] font-semibold text-background">Ajukan kolaborasi <ArrowRight className="size-3.5" /></Link>
          </div>

          <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Tampilan permintaan">
            <button type="button" aria-pressed={view === 'sent'} onClick={() => setView('sent')} className={`rounded-full px-3.5 py-2 text-[11px] font-semibold ${view === 'sent' ? 'bg-foreground text-background shadow-sm' : 'border border-border bg-card text-muted-foreground'}`}>Permintaan saya</button>
            <button type="button" aria-pressed={view === 'received'} onClick={() => setView('received')} className={`rounded-full px-3.5 py-2 text-[11px] font-semibold ${view === 'received' ? 'bg-foreground text-background shadow-sm' : 'border border-border bg-card text-muted-foreground'}`}>Masuk untuk freelancer</button>
          </div>
          <p className="mt-2 text-[10px] leading-5 text-muted-foreground">Tampilan freelancer saat ini adalah pratinjau prototipe. Pembatasan akses berdasarkan akun/role masuk Tahap 5.</p>
          {view === 'received' && <label className="mt-3 flex max-w-xl flex-col gap-1.5 text-[11px] font-semibold">Pratinjau freelancer
            <select value={activeProfessionalId} onChange={(event) => setActiveProfessionalId(event.target.value)} className="rounded-xl border border-input bg-card px-3 py-2.5 text-[12px] font-normal outline-none focus:ring-2 focus:ring-ring">
              {profiles.map((profile) => <option key={profile.id} value={profile.id}>{profile.name} · {profile.title}</option>)}
            </select>
          </label>}

          {visibleRequests.length === 0 ? (
            <section className="mt-5 rounded-2xl border border-dashed border-border bg-card px-6 py-10 text-center">
              <MessageCircle className="mx-auto size-5 text-primary" />
              <h2 className="mt-3 font-serif text-[20px] font-semibold">Belum ada permintaan</h2>
              <p className="mx-auto mt-1.5 max-w-md text-[11px] leading-5 text-muted-foreground">Permintaan yang dibuat akan muncul di sini untuk ditinjau UMKM dan freelancer.</p>
              {view === 'sent' && <Link href="/projects/new" className="mt-4 inline-flex rounded-full bg-foreground px-4 py-2 text-[11px] font-semibold text-background">Buat permintaan pertama</Link>}
            </section>
          ) : (
            <div className="mt-5 flex flex-col gap-2.5">
              {visibleRequests.map((request) => (
                <Link key={request.id} href={`/projects/${request.id}`} className="rounded-2xl border border-border bg-card p-4 transition hover:border-primary/40 sm:p-5">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2"><StatusBadge status={request.status} /><span className="text-[10px] text-muted-foreground">{request.category}</span></div>
                      <h2 className="mt-2 font-serif text-[18px] font-semibold">{request.title}</h2>
                      <p className="mt-1.5 line-clamp-2 text-[11px] leading-5 text-muted-foreground">{request.description}</p>
                      <p className="mt-3 text-[10px] text-muted-foreground">{request.businessName} → {request.professionalName}</p>
                    </div>
                    <ArrowRight className="hidden size-4 shrink-0 text-muted-foreground sm:block" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>
    </AuthenticatedShell>
  )
}

export function CollaborationRequestDetail({ requestId }: { requestId: string }) {
  const { requests, ready } = useCollaborationRequests()
  const request = requests.find((item) => item.id === requestId)
  const [status, setStatus] = useState<CollaborationStatus>('Menunggu tanggapan')
  const [response, setResponse] = useState('')
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (!request) return
    setStatus(request.status)
    setResponse(request.response)
  }, [request])

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!request) return
    updateCollaborationRequest(request.id, { status, response: response.trim() })
    setSaved(true)
  }

  return (
    <AuthenticatedShell>
      <main className="min-h-0 px-5 py-6 sm:px-7 lg:px-9 lg:py-7">
        <div className="mx-auto max-w-[1080px]">
          <Link href="/projects" className="inline-flex items-center gap-2 text-[11px] font-semibold text-primary"><ArrowLeft className="size-3.5" /> Semua permintaan</Link>
          {!ready ? (
            <p role="status" className="mt-5 text-[12px] text-muted-foreground">Memuat permintaan…</p>
          ) : !request ? (
            <section className="mt-5 rounded-2xl border border-border bg-card p-5 sm:p-6">
              <h1 className="font-serif text-[24px] font-bold tracking-[-0.03em]">Permintaan tidak ditemukan</h1>
              <p className="mt-2 text-[12px] leading-5 text-muted-foreground">Permintaan mungkin belum tersedia pada browser ini.</p>
            </section>
          ) : (
            <>
              <section className="mt-4 rounded-2xl border border-border bg-card p-4 sm:p-6">
                <div className="flex flex-wrap items-center gap-3"><StatusBadge status={request.status} /><span className="text-[10px] text-muted-foreground">{request.category}</span></div>
                <h1 className="mt-3 font-serif text-[26px] font-bold tracking-[-0.03em] sm:text-[30px]">{request.title}</h1>
                <p className="mt-3 whitespace-pre-wrap text-[12px] leading-6 text-muted-foreground">{request.description}</p>
                <div className="mt-5 grid gap-3 border-t border-border pt-4 sm:grid-cols-2">
                  <div><p className="text-[10px] text-muted-foreground">UMKM</p><p className="mt-1 text-[12px] font-semibold">{request.businessName} · {request.requesterName}</p></div>
                  <div><p className="text-[10px] text-muted-foreground">Freelancer yang dituju</p><p className="mt-1 text-[12px] font-semibold">{request.professionalName}</p></div>
                </div>
              </section>

              <section className="mt-4 rounded-2xl border border-border bg-card p-4 sm:p-6">
                <div className="flex items-center gap-2.5"><MessageCircle className="size-4 text-primary" /><h2 className="font-serif text-[20px] font-semibold">Status dan tanggapan</h2></div>
                <p className="mt-1.5 text-[11px] leading-5 text-muted-foreground">Pratinjau prototipe: freelancer dapat memperbarui status dan menulis tanggapan. Tahap 5 akan membatasi tindakan menurut role akun.</p>
                <form onSubmit={submit} className="mt-4 flex flex-col gap-4">
                  <label className="flex flex-col gap-1.5 text-[11px] font-semibold">Status permintaan
                    <select value={status} onChange={(event) => { setStatus(event.target.value as CollaborationStatus); setSaved(false) }} className="rounded-xl border border-input bg-card px-3 py-2.5 text-[12px] font-normal outline-none focus:ring-2 focus:ring-ring">
                      {collaborationStatusOptions.map((option) => <option key={option} value={option}>{option}</option>)}
                    </select>
                  </label>
                  <label className="flex flex-col gap-1.5 text-[11px] font-semibold">Tanggapan freelancer
                    <textarea value={response} onChange={(event) => { setResponse(event.target.value); setSaved(false) }} rows={5} maxLength={2000} placeholder="Tuliskan tanggapan atau ajakan untuk berdiskusi..." className="resize-y rounded-xl border border-input bg-card px-3 py-2.5 text-[12px] font-normal leading-6 outline-none focus:ring-2 focus:ring-ring" />
                  </label>
                  <div className="flex flex-wrap items-center gap-3"><button type="submit" className="inline-flex items-center gap-2 rounded-full bg-foreground px-4 py-2.5 text-[11px] font-semibold text-background"><Send className="size-3.5" /> Simpan tanggapan</button>{saved && <p role="status" className="text-[11px] font-medium text-primary">Status dan tanggapan tersimpan di browser ini.</p>}</div>
                </form>
                {request.response && <div className="mt-4 rounded-xl bg-muted/70 p-4"><p className="text-[9px] font-semibold uppercase tracking-wide text-primary">Tanggapan terbaru</p><p className="mt-1.5 whitespace-pre-wrap text-[11px] leading-5">{request.response}</p></div>}
              </section>
            </>
          )}
        </div>
      </main>
    </AuthenticatedShell>
  )
}
