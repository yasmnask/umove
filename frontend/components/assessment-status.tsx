'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { ArrowRight, CheckCircle2, ClipboardCheck, Loader2 } from 'lucide-react'
import { assessmentErrorMessage, getCurrentAssessment, type AssessmentSessionResponse } from '@/lib/assessment-api'

export function AssessmentStatus({ compact = false }: { compact?: boolean }) {
  const [data, setData] = useState<AssessmentSessionResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')

    getCurrentAssessment()
      .then((result) => { if (active) setData(result) })
      .catch((caught) => { if (active) setError(assessmentErrorMessage(caught)) })
      .finally(() => { if (active) setLoading(false) })

    return () => { active = false }
  }, [attempt])

  const cardClassName = `rounded-2xl border border-border bg-background p-5 ${compact ? '' : 'sm:p-6'}`

  if (loading) {
    return <div className={cardClassName} role="status"><span className="inline-flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="size-4 animate-spin" />Memuat status assessment…</span></div>
  }

  if (error) {
    return <div className={cardClassName}><div className="flex items-start gap-3"><span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary"><ClipboardCheck className="size-5" /></span><div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Penilaian Usaha</p><h2 className="mt-2 font-serif text-2xl font-semibold">Status belum dapat dimuat</h2><p role="alert" className="mt-2 text-sm leading-6 text-muted-foreground">{error}</p><button type="button" onClick={() => setAttempt((value) => value + 1)} className="mt-4 inline-flex items-center gap-2 rounded-xl border border-border px-4 py-2.5 text-xs font-semibold">Coba lagi</button></div></div></div>
  }

  const assessment = data?.assessment

  if (!assessment) {
    return <div className={cardClassName}><div className="flex items-start gap-3"><span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary"><ClipboardCheck className="size-5" /></span><div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Penilaian Usaha</p><h2 className="mt-2 font-serif text-2xl font-semibold">Belum dinilai</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">Kenali kondisi usaha kamu dan temukan area yang perlu dikembangkan.</p><Link href="/business/assessment" className="mt-4 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground">Mulai Penilaian <ArrowRight className="size-3.5" /></Link></div></div></div>
  }

  const submitted = assessment.status === 'submitted'
  const answered = data?.progress.answered ?? 0
  const required = data?.progress.required ?? 0

  return <div className={cardClassName}><div className="flex items-center justify-between gap-4"><div className="flex items-start gap-3"><span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">{submitted ? <CheckCircle2 className="size-5" /> : <ClipboardCheck className="size-5" />}</span><div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Penilaian Usaha</p><p className="mt-2 font-serif text-2xl font-semibold">{submitted ? 'Assessment terkirim' : 'Assessment dalam proses'}</p><p className="mt-1 text-sm text-muted-foreground">{answered} dari {required} pertanyaan terjawab</p></div></div><Link href={submitted ? '/business/assessment/result' : '/business/assessment'} className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-border px-3 py-2 text-xs font-semibold">{submitted ? 'Lihat Jawaban' : 'Lanjutkan'} <ArrowRight className="size-3.5" /></Link></div><div className="mt-5 h-2 rounded-full bg-muted"><div className="h-2 rounded-full bg-primary" style={{ width: `${required > 0 ? Math.min(100, (answered / required) * 100) : 0}%` }} /></div><p className="mt-3 text-xs leading-5 text-muted-foreground">{submitted ? 'Skor dan prioritas belum tersedia karena formula assessment masih menunggu persetujuan.' : 'Jawaban tersimpan di akunmu. Selesaikan semua pertanyaan untuk mengirim assessment.'}</p></div>
}
