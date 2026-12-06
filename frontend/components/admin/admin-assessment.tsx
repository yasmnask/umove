'use client'

import { useEffect, useState } from 'react'
import { AlertTriangle, ClipboardCheck, Loader2 } from 'lucide-react'
import { adminErrorMessage, getAdminAssessment, type AdminAssessmentData } from '@/lib/admin-api'
import { AdminEmptyState, AdminPageHeading, AdminStatus, buttonPrimaryClassName } from '@/components/admin/admin-primitives'

const typeLabels: Record<string, string> = { single: 'Satu pilihan', multiple: 'Pilihan jamak', frequency: 'Frekuensi', rating: 'Rating' }

export function AdminAssessment() {
  const [data, setData] = useState<AdminAssessmentData | null>(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    setError('')

    getAdminAssessment()
      .then((result) => { if (active) setData(result) })
      .catch((caught) => { if (active) setError(adminErrorMessage(caught)) })

    return () => { active = false }
  }, [attempt])

  if (!data) {
    return <div className="rounded-2xl border border-border bg-card p-6 text-[12px] text-muted-foreground">
      {error ? <div className="flex flex-col items-start gap-3"><p role="alert">{error}</p><button type="button" onClick={() => setAttempt((value) => value + 1)} className={buttonPrimaryClassName}>Coba lagi</button></div> : <span role="status" className="inline-flex items-center gap-2"><Loader2 className="size-4 animate-spin" />Memuat assessment…</span>}
    </div>
  }

  const indicators = data.dimensions.flatMap((dimension) => dimension.indicators.map((indicator) => ({ ...indicator, dimension: dimension.label })))
  const pendingCount = indicators.filter((indicator) => indicator.validation_status === 'needs-validation').length

  return <div>
    <AdminPageHeading eyebrow="Konfigurasi assessment" title="Dimensi & indikator" description="Tinjau struktur assessment baseline. Data pada halaman ini hanya dapat dibaca sampai formula dan indikator divalidasi oleh pemilik proyek." />
    <div className="mt-6 flex items-start gap-3 rounded-xl border border-primary/15 bg-secondary/45 p-4"><AlertTriangle className="mt-0.5 size-4 shrink-0 text-primary" /><p className="text-[12px] leading-6 text-muted-foreground">{data.meta.message} Dimensi Keuangan {data.meta.keuangan_empty ? 'belum memiliki indikator.' : 'sudah memiliki indikator.'}</p></div>

    <section className="mt-8" aria-labelledby="dimensions-heading"><div className="flex items-end justify-between gap-4"><div><p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-primary">Struktur</p><h2 id="dimensions-heading" className="mt-1 font-serif text-[22px] font-semibold tracking-[-0.02em]">Dimensi assessment</h2></div><p className="text-[12px] text-muted-foreground">{data.dimensions.length} dimensi</p></div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{data.dimensions.map((dimension) => <article key={dimension.id} className="rounded-2xl border border-border bg-card p-5"><div className="flex items-start justify-between gap-3"><div><h3 className="font-semibold">{dimension.label}</h3><p className="mt-1 text-[12px] text-muted-foreground">{dimension.indicators_count} indikator</p></div><AdminStatus tone={dimension.status === 'active' && dimension.indicators_count > 0 ? 'good' : 'warning'}>{dimension.indicators_count === 0 ? 'Belum ada indikator' : dimension.status === 'active' ? 'Aktif' : 'Draft'}</AdminStatus></div></article>)}</div>
    </section>

    <section className="mt-10" aria-labelledby="indicators-heading"><div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end"><div><p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-primary">Pertanyaan</p><h2 id="indicators-heading" className="mt-1 font-serif text-[22px] font-semibold tracking-[-0.02em]">Indikator baseline</h2></div><p className="text-[12px] text-muted-foreground">{indicators.length} indikator · {pendingCount} perlu validasi</p></div>
      {indicators.length === 0 ? <div className="mt-4"><AdminEmptyState icon={ClipboardCheck} title="Belum ada indikator" description="Indikator akan tampil setelah data baseline tersedia." /></div> : <div className="mt-4 overflow-hidden rounded-2xl border border-border bg-card"><div className="overflow-x-auto"><table className="w-full min-w-[860px] border-collapse text-left text-[12px]"><thead className="bg-muted/60 text-muted-foreground"><tr><th scope="col" className="px-4 py-2.5 font-medium">Pertanyaan</th><th scope="col" className="px-4 py-2.5 font-medium">Dimensi</th><th scope="col" className="px-4 py-2.5 font-medium">Tipe</th><th scope="col" className="px-4 py-2.5 font-medium">Validasi</th></tr></thead><tbody className="divide-y divide-border">{indicators.map((indicator) => <tr key={indicator.id}><td className="max-w-[430px] px-4 py-3"><p className="font-medium leading-6">{indicator.question}</p><p className="mt-1 text-[12px] text-muted-foreground">{indicator.options.length} opsi jawaban</p></td><td className="px-4 py-3">{indicator.dimension}</td><td className="px-4 py-3">{typeLabels[indicator.type] ?? indicator.type}</td><td className="px-4 py-3"><AdminStatus tone={indicator.validation_status === 'validated' ? 'good' : 'warning'}>{indicator.validation_status === 'validated' ? 'Tervalidasi' : 'Perlu validasi'}</AdminStatus></td></tr>)}</tbody></table></div></div>}
    </section>
  </div>
}
