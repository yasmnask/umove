'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { AlertTriangle, ArrowLeft, ArrowRight, CheckCircle2, ClipboardCheck, Lightbulb, Loader2 } from 'lucide-react'
import { AuthenticatedShell } from '@/components/authenticated-shell'
import {
  assessmentErrorMessage,
  getAssessmentIndicators,
  getCurrentAssessment,
  type AssessmentDimensionData,
  type AssessmentSession,
} from '@/lib/assessment-api'

function formatDate(value: string | null) {
  if (!value) return '—'
  return new Intl.DateTimeFormat('id-ID', { dateStyle: 'long', timeStyle: 'short' }).format(new Date(value))
}

function displayAnswer(answer: string | string[]) {
  return Array.isArray(answer) ? answer.join(', ') : answer
}

export default function ResultPage() {
  const [dimensions, setDimensions] = useState<AssessmentDimensionData[]>([])
  const [assessment, setAssessment] = useState<AssessmentSession | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')

    Promise.all([getAssessmentIndicators(), getCurrentAssessment()])
      .then(([indicatorResponse, currentResponse]) => {
        if (!active) return
        setDimensions(indicatorResponse.dimensions)
        setAssessment(currentResponse.assessment)
      })
      .catch((caught) => {
        if (active) setError(assessmentErrorMessage(caught))
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => { active = false }
  }, [attempt])

  const answerById = useMemo(() => new Map((assessment?.answers ?? []).map((answer) => [answer.indicator_id, answer.answer])), [assessment])
  const answeredCount = useMemo(() => dimensions.flatMap((dimension) => dimension.indicators).filter((indicator) => {
    const answer = answerById.get(indicator.id)
    return Array.isArray(answer) ? answer.length > 0 : typeof answer === 'string' && answer.trim() !== ''
  }).length, [answerById, dimensions])

  if (loading) {
    return <AuthenticatedShell><main className="flex min-h-screen items-center justify-center bg-muted/35 px-5 py-8"><div role="status" className="inline-flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="size-4 animate-spin" />Memuat jawaban assessment…</div></main></AuthenticatedShell>
  }

  if (error) {
    return <AuthenticatedShell><main className="min-h-screen bg-muted/35 px-5 py-8 sm:py-12"><div className="mx-auto max-w-3xl rounded-3xl border border-border bg-background p-7 sm:p-10"><div className="flex items-start gap-3"><AlertTriangle className="mt-0.5 size-5 shrink-0 text-destructive" /><div><h1 className="font-serif text-3xl font-semibold">Jawaban belum dapat dimuat</h1><p role="alert" className="mt-3 text-sm leading-6 text-muted-foreground">{error}</p><button type="button" onClick={() => setAttempt((value) => value + 1)} className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground">Coba lagi <ArrowRight className="size-4" /></button></div></div></div></main></AuthenticatedShell>
  }

  if (!assessment) {
    return <AuthenticatedShell><main className="min-h-screen bg-muted/35 px-5 py-6 sm:px-8 sm:py-10"><div className="mx-auto max-w-3xl"><Link href="/app" className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" />Kembali ke ringkasan</Link><section className="mt-8 rounded-3xl border border-border bg-background p-7 sm:p-10"><div className="flex size-14 items-center justify-center rounded-2xl bg-secondary text-primary"><Lightbulb className="size-6" /></div><h1 className="mt-6 font-serif text-3xl font-semibold">Hasil assessment belum tersedia</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">Selesaikan assessment terlebih dahulu. Tidak ada data contoh yang ditampilkan sebagai hasil usaha kamu.</p><Link href="/business/assessment" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground">Mulai assessment <ArrowRight className="size-4" /></Link></section></div></main></AuthenticatedShell>
  }

  const submitted = assessment.status === 'submitted'

  return <AuthenticatedShell><main className="min-h-screen bg-muted/35 px-5 py-6 sm:px-8 sm:py-10"><div className="mx-auto max-w-6xl"><Link href="/app" className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" />Kembali ke ringkasan</Link>

    <div className="mt-8 grid gap-6 lg:grid-cols-[0.8fr_1.2fr]"><section className="rounded-3xl bg-primary p-7 text-primary-foreground sm:p-10"><p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary-foreground/70">Jawaban Assessment</p><div className="mt-10 flex size-14 items-center justify-center rounded-2xl bg-primary-foreground/10"><CheckCircle2 className="size-7" /></div><h1 className="mt-6 font-serif text-4xl font-semibold">{submitted ? 'Assessment terkirim.' : 'Assessment masih draft.'}</h1><p className="mt-4 text-sm leading-6 text-primary-foreground/80">{submitted ? `Dikirim pada ${formatDate(assessment.submitted_at)}.` : 'Jawaban sudah tersimpan di akunmu, tetapi assessment belum dikirim.'}</p><div className="mt-8 rounded-2xl bg-primary-foreground/10 p-4"><p className="text-xs uppercase tracking-[0.14em] text-primary-foreground/70">Progress jawaban</p><p className="mt-2 font-serif text-3xl font-semibold">{answeredCount} / {dimensions.flatMap((dimension) => dimension.indicators).length}</p></div></section>
      <section className="rounded-3xl border border-border bg-background p-7 sm:p-10"><p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Status pemrosesan</p><h2 className="mt-4 font-serif text-3xl font-semibold">Skor dan prioritas belum tersedia.</h2><p className="mt-4 max-w-2xl text-sm leading-7 text-muted-foreground">Jawaban sudah tersimpan secara persisten. Perhitungan skor, penentuan prioritas, dan rekomendasi belum dijalankan karena formula serta aturan assessment masih menunggu persetujuan.</p><div className="mt-8 flex items-start gap-3 rounded-2xl bg-muted p-4"><Lightbulb className="mt-0.5 size-5 shrink-0 text-primary" /><p className="text-sm leading-6">Tidak ada skor atau prioritas yang dibuat otomatis pada tahap ini. Jawaban ditampilkan agar dapat ditinjau kembali.</p></div>{!submitted && <Link href="/business/assessment" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground">Lanjutkan assessment <ArrowRight className="size-4" /></Link>}</section></div>

    <section className="mt-8 rounded-3xl border border-border bg-background p-6 sm:p-8"><div className="flex items-end justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Rekap jawaban</p><h2 className="mt-2 font-serif text-3xl font-semibold">Tujuh dimensi U-MOVE</h2></div><span className="hidden items-center gap-2 text-sm text-muted-foreground sm:flex"><ClipboardCheck className="size-4" />{answeredCount} jawaban tersimpan</span></div><div className="mt-8 grid gap-5 lg:grid-cols-2">{dimensions.map((dimension) => { const answered = dimension.indicators.filter((indicator) => { const answer = answerById.get(indicator.id); return Array.isArray(answer) ? answer.length > 0 : typeof answer === 'string' && answer.trim() !== '' }); return <article key={dimension.id} className="rounded-2xl border border-border p-5"><div className="flex items-start justify-between gap-3"><div><h3 className="font-semibold">{dimension.label}</h3><p className="mt-1 text-xs text-muted-foreground">{answered.length} dari {dimension.indicators.length} indikator terjawab</p></div>{answered.length === 0 && <span className="rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground">Kosong</span>}</div>{answered.length > 0 ? <dl className="mt-5 flex flex-col gap-4">{answered.map((indicator) => <div key={indicator.id}><dt className="text-sm font-medium leading-6">{indicator.question}</dt><dd className="mt-1 text-sm leading-6 text-muted-foreground">{displayAnswer(answerById.get(indicator.id) ?? '')}</dd></div>)}</dl> : <p className="mt-5 text-sm leading-6 text-muted-foreground">Belum ada indikator atau jawaban pada dimensi ini.</p>}</article> })}</div></section>

    <div className="mt-8 flex flex-wrap gap-3"><Link href="/app" className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground">Kembali ke ringkasan <ArrowRight className="size-4" /></Link><Link href="/business/recommendations" className="inline-flex items-center gap-2 rounded-xl border border-border bg-background px-5 py-3 text-sm font-semibold">Lihat rekomendasi</Link></div>
  </div></main></AuthenticatedShell>
}
