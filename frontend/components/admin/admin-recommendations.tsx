'use client'

import { useEffect, useState } from 'react'
import { FileSliders, Loader2, ShieldAlert } from 'lucide-react'
import { adminErrorMessage, getAdminRecommendations, type AdminRecommendationsData } from '@/lib/admin-api'
import { AdminEmptyState, AdminPageHeading, buttonPrimaryClassName } from '@/components/admin/admin-primitives'

export function AdminRecommendations() {
  const [data, setData] = useState<AdminRecommendationsData | null>(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    setError('')

    getAdminRecommendations()
      .then((result) => { if (active) setData(result) })
      .catch((caught) => { if (active) setError(adminErrorMessage(caught)) })

    return () => { active = false }
  }, [attempt])

  if (!data) {
    return <div className="rounded-2xl border border-border bg-card p-6 text-[12px] text-muted-foreground">
      {error ? <div className="flex flex-col items-start gap-3"><p role="alert">{error}</p><button type="button" onClick={() => setAttempt((value) => value + 1)} className={buttonPrimaryClassName}>Coba lagi</button></div> : <span role="status" className="inline-flex items-center gap-2"><Loader2 className="size-4 animate-spin" />Memuat aturan rekomendasi…</span>}
    </div>
  }

  return <div>
    <AdminPageHeading eyebrow="Konfigurasi rekomendasi" title="Aturan rekomendasi" description="Tinjau aturan yang menghubungkan jawaban assessment dengan tindakan dan kategori layanan." />
    <div className="mt-6 flex items-start gap-3 rounded-xl border border-primary/15 bg-secondary/45 p-4"><ShieldAlert className="mt-0.5 size-4 shrink-0 text-primary" /><div><p className="text-[12px] font-semibold">Halaman baca saja</p><p className="mt-1 text-[12px] leading-6 text-muted-foreground">{data.meta.reason}</p></div></div>

    <section className="mt-6" aria-label="Daftar aturan rekomendasi">
      {data.rules.length === 0 ? <AdminEmptyState icon={FileSliders} title={data.meta.message} description="Tidak ada saran yang dibuat otomatis. Aturan akan ditambahkan setelah pemicu, tindakan, dan pemetaan layanan disetujui." /> : <div className="rounded-2xl border border-border bg-card p-5 text-[12px] text-muted-foreground">{data.rules.length} aturan tersedia.</div>}
    </section>
  </div>
}
