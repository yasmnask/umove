'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Lightbulb,
  Loader2,
} from 'lucide-react'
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

  const answerById = useMemo(
    () => new Map((assessment?.answers ?? []).map((answer) => [answer.indicator_id, answer.answer])),
    [assessment],
  )
  const totalIndicators = dimensions.flatMap((dimension) => dimension.indicators).length
  const answeredCount = useMemo(
    () => dimensions.flatMap((dimension) => dimension.indicators).filter((indicator) => {
      const answer = answerById.get(indicator.id)
      return Array.isArray(answer) ? answer.length > 0 : typeof answer === 'string' && answer.trim() !== ''
    }).length,
    [answerById, dimensions],
  )

  if (loading) {
    return (
      <AuthenticatedShell>
        <main className="flex min-h-[60vh] items-center justify-center px-5 py-8">
          <div role="status" className="inline-flex items-center gap-2 text-[12px] text-muted-foreground">
            <Loader2 className="size-4 animate-spin" /> Memuat jawaban assessment…
          </div>
        </main>
      </AuthenticatedShell>
    )
  }

  if (error) {
    return (
      <AuthenticatedShell>
        <main className="px-5 py-6 sm:px-7 lg:px-9 lg:py-7">
          <div className="mx-auto max-w-3xl rounded-2xl border border-border bg-card p-5 sm:p-6">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 size-5 shrink-0 text-destructive" />
              <div>
                <h1 className="font-serif text-[24px] font-bold tracking-[-0.03em]">Jawaban belum dapat dimuat</h1>
                <p role="alert" className="mt-2 text-[12px] leading-5 text-muted-foreground">{error}</p>
                <button type="button" onClick={() => setAttempt((value) => value + 1)} className="mt-4 inline-flex items-center gap-2 rounded-full bg-foreground px-4 py-2 text-[11px] font-semibold text-background">
                  Coba lagi <ArrowRight className="size-3.5" />
                </button>
              </div>
            </div>
          </div>
        </main>
      </AuthenticatedShell>
    )
  }

  if (!assessment) {
    return (
      <AuthenticatedShell>
        <main className="px-5 py-6 sm:px-7 lg:px-9 lg:py-7">
          <div className="mx-auto max-w-3xl">
            <Link href="/app" className="inline-flex items-center gap-2 text-[11px] font-medium text-muted-foreground hover:text-foreground">
              <ArrowLeft className="size-3.5" /> Kembali ke ringkasan
            </Link>
            <section className="mt-5 rounded-2xl border border-border bg-card p-5 sm:p-6">
              <div className="flex size-11 items-center justify-center rounded-xl bg-secondary text-primary">
                <Lightbulb className="size-5" />
              </div>
              <h1 className="mt-4 font-serif text-[26px] font-bold tracking-[-0.035em]">Hasil assessment belum tersedia</h1>
              <p className="mt-2 max-w-2xl text-[12px] leading-5 text-muted-foreground">Selesaikan assessment terlebih dahulu. Tidak ada data contoh yang ditampilkan sebagai hasil usaha kamu.</p>
              <Link href="/business/assessment" className="mt-4 inline-flex items-center gap-2 rounded-full bg-foreground px-4 py-2.5 text-[11px] font-semibold text-background">
                Mulai assessment <ArrowRight className="size-3.5" />
              </Link>
            </section>
          </div>
        </main>
      </AuthenticatedShell>
    )
  }

  const submitted = assessment.status === 'submitted'

  return (
    <AuthenticatedShell>
      <main className="min-h-0 px-5 py-6 sm:px-7 lg:px-9 lg:py-7">
        <div className="mx-auto max-w-[1280px]">
          <Link href="/app" className="inline-flex items-center gap-2 text-[11px] font-medium text-muted-foreground hover:text-foreground">
            <ArrowLeft className="size-3.5" /> Kembali ke ringkasan
          </Link>

          <div className="mt-5 grid gap-4 lg:grid-cols-[0.8fr_1.2fr]">
            <section className="rounded-2xl bg-foreground p-5 text-background sm:p-6">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-background/60">Jawaban Assessment</p>
              <div className="mt-8 flex size-11 items-center justify-center rounded-xl bg-background/10">
                <CheckCircle2 className="size-5" />
              </div>
              <h1 className="mt-4 font-serif text-[28px] font-bold tracking-[-0.035em]">
                {submitted ? 'Assessment terkirim.' : 'Assessment masih draft.'}
              </h1>
              <p className="mt-2 text-[12px] leading-5 text-background/70">
                {submitted ? `Dikirim pada ${formatDate(assessment.submitted_at)}.` : 'Jawaban sudah tersimpan di akunmu, tetapi assessment belum dikirim.'}
              </p>
              <div className="mt-6 rounded-xl bg-background/10 p-3.5">
                <p className="text-[9px] uppercase tracking-[0.14em] text-background/60">Progress jawaban</p>
                <p className="mt-1.5 font-serif text-[26px] font-bold leading-none">{answeredCount} / {totalIndicators}</p>
              </div>
            </section>

            <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-primary">Status pemrosesan</p>
              <h2 className="mt-3 font-serif text-[24px] font-bold tracking-[-0.03em]">Skor dan prioritas belum tersedia.</h2>
              <p className="mt-2 max-w-2xl text-[12px] leading-6 text-muted-foreground">Jawaban sudah tersimpan secara persisten. Perhitungan skor, penentuan prioritas, dan rekomendasi belum dijalankan karena formula serta aturan assessment masih menunggu persetujuan.</p>
              <div className="mt-5 flex items-start gap-3 rounded-xl bg-muted/70 p-3.5">
                <Lightbulb className="mt-0.5 size-4 shrink-0 text-primary" />
                <p className="text-[11px] leading-5">Tidak ada skor atau prioritas yang dibuat otomatis pada tahap ini. Jawaban ditampilkan agar dapat ditinjau kembali.</p>
              </div>
              {!submitted && (
                <Link href="/business/assessment" className="mt-4 inline-flex items-center gap-2 rounded-full bg-foreground px-4 py-2 text-[11px] font-semibold text-background">
                  Lanjutkan assessment <ArrowRight className="size-3.5" />
                </Link>
              )}
            </section>
          </div>

          <section className="mt-4 rounded-2xl border border-border bg-card p-4 sm:p-5">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-primary">Rekap jawaban</p>
                <h2 className="mt-1.5 font-serif text-[20px] font-semibold">Tujuh dimensi U-MOVE</h2>
              </div>
              <span className="hidden items-center gap-1.5 text-[10px] text-muted-foreground sm:flex">
                <ClipboardCheck className="size-3.5" /> {answeredCount} jawaban tersimpan
              </span>
            </div>

            <div className="mt-4 grid gap-3 lg:grid-cols-2">
              {dimensions.map((dimension) => {
                const answered = dimension.indicators.filter((indicator) => {
                  const answer = answerById.get(indicator.id)
                  return Array.isArray(answer) ? answer.length > 0 : typeof answer === 'string' && answer.trim() !== ''
                })

                return (
                  <article key={dimension.id} className="rounded-xl border border-border/70 bg-background/60 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-[12px] font-semibold">{dimension.label}</h3>
                        <p className="mt-1 text-[10px] text-muted-foreground">{answered.length} dari {dimension.indicators.length} indikator terjawab</p>
                      </div>
                      {answered.length === 0 && <span className="rounded-full bg-muted px-2.5 py-1 text-[9px] text-muted-foreground">Kosong</span>}
                    </div>
                    {answered.length > 0 ? (
                      <dl className="mt-3.5 flex flex-col gap-3">
                        {answered.map((indicator) => (
                          <div key={indicator.id}>
                            <dt className="text-[11px] font-medium leading-5">{indicator.question}</dt>
                            <dd className="mt-1 text-[10px] leading-5 text-muted-foreground">{displayAnswer(answerById.get(indicator.id) ?? '')}</dd>
                          </div>
                        ))}
                      </dl>
                    ) : (
                      <p className="mt-3 text-[10px] leading-5 text-muted-foreground">Belum ada indikator atau jawaban pada dimensi ini.</p>
                    )}
                  </article>
                )
              })}
            </div>
          </section>

          <div className="mt-4 flex flex-wrap gap-2.5">
            <Link href="/app" className="inline-flex items-center gap-2 rounded-full bg-foreground px-4 py-2.5 text-[11px] font-semibold text-background">
              Kembali ke ringkasan <ArrowRight className="size-3.5" />
            </Link>
            <Link href="/business/recommendations" className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2.5 text-[11px] font-semibold">
              Lihat rekomendasi
            </Link>
          </div>
        </div>
      </main>
    </AuthenticatedShell>
  )
}
