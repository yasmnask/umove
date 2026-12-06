'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Loader2,
  RotateCcw,
  Save,
  Send,
  ShieldCheck,
} from 'lucide-react'
import { UMoveShell } from '@/components/umove-shell'
import { assessmentReviewNotice, type AssessmentAnswers } from '@/lib/assessment'
import {
  assessmentErrorMessage,
  createAssessment,
  getAssessmentIndicators,
  getCurrentAssessment,
  saveAssessmentAnswers,
  submitAssessment,
  type AssessmentDimensionData,
  type AssessmentIndicatorData,
  type AssessmentSession,
  type AssessmentSessionResponse,
} from '@/lib/assessment-api'

function isAnswered(value: string | string[] | undefined): boolean {
  if (value === undefined) return false
  if (Array.isArray(value)) return value.length > 0
  return value.trim() !== ''
}

function answersBySlug(session: AssessmentSession, dimensions: AssessmentDimensionData[]): AssessmentAnswers {
  const slugById = new Map(dimensions.flatMap((dimension) => dimension.indicators.map((indicator) => [indicator.id, indicator.slug] as const)))
  const result: AssessmentAnswers = {}

  for (const answer of session.answers) {
    const slug = slugById.get(answer.indicator_id)
    if (slug && answer.answer !== null) result[slug] = answer.answer
  }

  return result
}

function buildAnswerPayload(answers: AssessmentAnswers, dimensions: AssessmentDimensionData[]) {
  const idBySlug = new Map(dimensions.flatMap((dimension) => dimension.indicators.map((indicator) => [indicator.slug, indicator.id] as const)))

  return Object.entries(answers).flatMap(([slug, value]) => {
    const indicatorId = idBySlug.get(slug)
    if (!indicatorId) return []
    return [{ indicator_id: indicatorId, answer: isAnswered(value) ? value : null }]
  })
}

function specialHelper(indicator: AssessmentIndicatorData) {
  if (indicator.slug === 'digital-platform') {
    return 'Pilihan "Belum menggunakan" bersifat eksklusif dan tidak dapat digabung dengan pilihan platform lain.'
  }
  if (indicator.slug === 'legalitas-izin') {
    return 'Pilih "Tidak relevan" bila sertifikasi atau izin tersebut memang tidak diperlukan untuk bidang usaha Anda.'
  }
  return null
}

export default function AssessmentPage() {
  const router = useRouter()
  const [dimensions, setDimensions] = useState<AssessmentDimensionData[]>([])
  const [assessment, setAssessment] = useState<AssessmentSession | null>(null)
  const [answers, setAnswers] = useState<AssessmentAnswers>({})
  const [activeIndex, setActiveIndex] = useState(0)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [saving, setSaving] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [savedMessage, setSavedMessage] = useState('')
  const [actionError, setActionError] = useState('')

  useEffect(() => {
    let active = true
    setLoading(true)
    setLoadError('')

    Promise.all([getAssessmentIndicators(), getCurrentAssessment()])
      .then(([indicatorResponse, currentResponse]) => {
        if (!active) return
        setDimensions(indicatorResponse.dimensions)

        if (currentResponse.assessment) {
          setAssessment(currentResponse.assessment)
          setAnswers(answersBySlug(currentResponse.assessment, indicatorResponse.dimensions))
        }
      })
      .catch((caught) => {
        if (active) setLoadError(assessmentErrorMessage(caught))
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [attempt])

  const allQuestions = useMemo(
    () => dimensions.flatMap((dimension) => dimension.indicators),
    [dimensions],
  )
  const totalAnswered = allQuestions.filter((question) => isAnswered(answers[question.slug])).length
  const complete = allQuestions.filter((question) => question.required).every((question) => isAnswered(answers[question.slug]))
  const currentDimension = dimensions[activeIndex]
  const categoryQuestions = currentDimension?.indicators ?? []
  const submitted = assessment?.status === 'submitted'
  const readOnly = submitted
  const validationStatus = allQuestions[0]?.validation_status ?? 'needs-validation'

  function update(slug: string, value: string | string[]) {
    setAnswers((current) => ({ ...current, [slug]: value }))
    setSavedMessage('')
    setActionError('')
  }

  function toggleMultiple(slug: string, value: string) {
    const current = Array.isArray(answers[slug]) ? (answers[slug] as string[]) : []

    if (value === 'Belum menggunakan') {
      update(slug, current.includes(value) ? [] : [value])
      return
    }

    const withoutExclusive = current.filter((item) => item !== 'Belum menggunakan')
    update(slug, withoutExclusive.includes(value) ? withoutExclusive.filter((item) => item !== value) : [...withoutExclusive, value])
  }

  async function ensureSession() {
    if (assessment && assessment.status === 'draft') return assessment

    const created = await createAssessment()
    if (!created.assessment) throw new Error('Assessment tidak dapat dibuat.')
    setAssessment(created.assessment)
    return created.assessment
  }

  async function persistAnswers(): Promise<AssessmentSessionResponse> {
    const session = await ensureSession()
    const result = await saveAssessmentAnswers(session.id, buildAnswerPayload(answers, dimensions))
    setAssessment(result.assessment)
    return result
  }

  async function saveDraft() {
    if (readOnly) return
    setActionError('')
    setSavedMessage('')
    setSaving(true)

    try {
      await persistAnswers()
      setSavedMessage('Draft jawaban berhasil disimpan.')
    } catch (caught) {
      setActionError(assessmentErrorMessage(caught))
    } finally {
      setSaving(false)
    }
  }

  async function submit() {
    if (readOnly) return
    setActionError('')

    if (!complete) {
      const firstIncomplete = dimensions.findIndex((dimension) =>
        dimension.indicators.some((indicator) => indicator.required && !isAnswered(answers[indicator.slug])),
      )
      if (firstIncomplete >= 0) setActiveIndex(firstIncomplete)
      setActionError('Lengkapi semua pertanyaan wajib sebelum submit assessment.')
      return
    }

    setSubmitting(true)

    try {
      const savedResponse = await persistAnswers()
      if (savedResponse.assessment?.status !== 'submitted') {
        const submittedResponse = await submitAssessment(savedResponse.assessment?.id ?? (await ensureSession()).id)
        setAssessment(submittedResponse.assessment)
      }
      router.push('/business/assessment/result')
    } catch (caught) {
      setActionError(assessmentErrorMessage(caught))
    } finally {
      setSubmitting(false)
    }
  }

  async function startNew() {
    setActionError('')
    setSavedMessage('')
    setSaving(true)

    try {
      const created = await createAssessment()
      if (!created.assessment) throw new Error('Assessment baru tidak dapat dibuat.')
      setAssessment(created.assessment)
      setAnswers({})
      setActiveIndex(0)
      setSavedMessage('Sesi assessment baru dimulai.')
    } catch (caught) {
      setActionError(assessmentErrorMessage(caught))
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <UMoveShell>
        <div role="status" className="flex min-h-[60vh] items-center justify-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" /> Memuat assessment…
        </div>
      </UMoveShell>
    )
  }

  if (loadError) {
    return (
      <UMoveShell>
        <section className="px-5 py-6 sm:px-7 lg:px-9 lg:py-7">
          <div className="mx-auto max-w-3xl rounded-2xl border border-destructive/20 bg-card p-5 sm:p-6">
            <AlertTriangle className="size-5 text-destructive" />
            <h1 className="mt-4 font-serif text-[24px] font-bold tracking-[-0.03em]">Assessment belum dapat dimuat</h1>
            <p role="alert" className="mt-2 text-[12px] leading-5 text-muted-foreground">{loadError}</p>
            <button type="button" onClick={() => setAttempt((value) => value + 1)} className="mt-4 inline-flex items-center gap-2 rounded-full bg-foreground px-4 py-2.5 text-[11px] font-semibold text-background">
              Coba lagi <ArrowRight className="size-3.5" />
            </button>
          </div>
        </section>
      </UMoveShell>
    )
  }

  return (
    <UMoveShell>
      <section className="px-5 py-6 sm:px-7 lg:px-9 lg:py-7">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
          <div>
            <h1 className="font-serif text-[30px] font-bold tracking-[-0.04em] sm:text-[34px]">Assessment Kebutuhan Usaha</h1>
            <p className="mt-1.5 max-w-2xl text-[13px] leading-6 text-muted-foreground">
              Jawab {allQuestions.length || 28} indikator baseline pada {dimensions.length || 7} dimensi usaha. Jawaban disimpan sebagai snapshot saat submit.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <div className="text-left">
              <p className="text-[10px] font-medium text-muted-foreground">Status Instrumen</p>
              <p className="mt-1 font-serif text-[20px] font-bold leading-none">{allQuestions.length} Indikator Baseline</p>
            </div>
            <span className="rounded-full bg-accent px-3 py-1.5 text-[10px] font-semibold text-accent-foreground">{validationStatus}</span>
          </div>
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-[minmax(270px,0.64fr)_1.36fr]">
          <aside className="h-fit rounded-2xl border border-border/70 bg-card p-4 shadow-[0_16px_44px_-40px_rgba(46,93,150,0.4)] sm:p-5">
            <h2 className="font-serif text-[18px] font-semibold">{dimensions.length || 7} Dimensi Usaha</h2>
            <div className="mt-4 flex flex-col gap-1.5">
              {dimensions.map((dimension, index) => {
                const total = dimension.indicators.length
                const answered = dimension.indicators.filter((indicator) => isAnswered(answers[indicator.slug])).length
                const completeDimension = total > 0 && answered === total
                const active = index === activeIndex

                return (
                  <button
                    key={dimension.id}
                    type="button"
                    onClick={() => setActiveIndex(index)}
                    className={`flex min-h-[46px] w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left transition ${
                      active
                        ? 'bg-foreground text-background shadow-sm'
                        : total === 0
                          ? 'bg-accent/70 text-accent-foreground hover:bg-accent'
                          : 'bg-muted/70 text-foreground hover:bg-secondary'
                    }`}
                  >
                    <span className={`flex size-5 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold ${active ? 'bg-background/15' : total === 0 ? 'bg-card/65' : 'bg-card'}`}>
                      {completeDimension ? <CheckCircle2 className="size-3.5" /> : index + 1}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-[12px] font-semibold">{dimension.label}</span>
                    <span className={`shrink-0 rounded-full px-2 py-0.5 text-[9px] font-semibold ${
                      active
                        ? 'bg-accent text-accent-foreground'
                        : total === 0
                          ? 'bg-card/65 text-accent-foreground'
                          : 'bg-card text-muted-foreground'
                    }`}>
                      {total === 0 ? 'Belum dinilai' : answered > 0 ? `${answered}/${total}` : `${total} ind.`}
                    </span>
                  </button>
                )
              })}
            </div>

            <div className="mt-4 flex items-start gap-2 rounded-xl bg-secondary/65 px-3 py-2.5 text-[10px] leading-5 text-secondary-foreground">
              <ShieldCheck className="mt-0.5 size-3.5 shrink-0" />
              {assessmentReviewNotice}
            </div>
          </aside>

          <div className="rounded-2xl border border-border/70 bg-card p-4 shadow-[0_16px_44px_-40px_rgba(46,93,150,0.4)] sm:p-5">
            <div className="flex flex-col gap-3 border-b border-border/70 pb-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  Dimensi {activeIndex + 1} dari {dimensions.length || 7}
                </p>
                <h2 className="mt-1.5 font-serif text-[20px] font-bold tracking-[-0.025em] sm:text-[22px]">{currentDimension?.label ?? 'Assessment'}</h2>
                <p className="mt-1.5 max-w-xl text-[11px] leading-5 text-muted-foreground">
                  Jawab sesuai kondisi usaha saat ini. Tidak ada jawaban yang salah.
                </p>
              </div>
              <span className={`w-fit shrink-0 rounded-full px-3 py-1.5 text-[10px] font-semibold ${submitted ? 'bg-accent text-accent-foreground' : assessment ? 'bg-secondary text-secondary-foreground' : 'bg-muted text-muted-foreground'}`}>
                {submitted ? 'Sudah dikirim' : assessment ? 'Draft jawaban' : 'Belum dimulai'}
              </span>
            </div>

            <div className="mt-4 flex items-center justify-between gap-3">
              <div className="h-1.5 flex-1 rounded-full bg-muted">
                <div
                  className="h-1.5 rounded-full bg-primary transition-all"
                  style={{ width: `${allQuestions.length > 0 ? (totalAnswered / allQuestions.length) * 100 : 0}%` }}
                />
              </div>
              <p className="shrink-0 text-[10px] font-medium text-muted-foreground">{totalAnswered} dari {allQuestions.length} terjawab</p>
            </div>

            {submitted && (
              <div className="mt-4 flex flex-col gap-3 rounded-xl bg-accent/55 px-3.5 py-2.5 text-[11px] leading-5 text-accent-foreground sm:flex-row sm:items-center sm:justify-between">
                <span>Assessment terakhir sudah dikirim. Mulai sesi baru untuk mengisi ulang jawaban.</span>
                <button type="button" onClick={startNew} disabled={saving} className="inline-flex w-fit items-center gap-2 rounded-full bg-foreground px-3.5 py-1.5 text-[10px] font-semibold text-background disabled:opacity-60">
                  {saving ? <Loader2 className="size-3 animate-spin" /> : <RotateCcw className="size-3" />} Mulai Sesi Baru
                </button>
              </div>
            )}

            {actionError && (
              <p role="alert" className="mt-4 flex items-start gap-2 rounded-xl bg-destructive/10 px-3.5 py-2.5 text-[10px] font-medium leading-5 text-destructive">
                <AlertTriangle className="mt-0.5 size-3.5 shrink-0" /> {actionError}
              </p>
            )}
            {savedMessage && (
              <p role="status" className="mt-4 flex items-center gap-2 rounded-xl bg-accent/60 px-3.5 py-2.5 text-[10px] font-medium leading-5 text-accent-foreground">
                <CheckCircle2 className="size-3.5" /> {savedMessage}
              </p>
            )}

            <div className="mt-4 flex flex-col gap-2.5">
              {categoryQuestions.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border bg-muted/55 px-4 py-6 text-center">
                  <ClipboardCheck className="mx-auto size-5 text-primary" />
                  <h3 className="mt-3 text-[12px] font-semibold">Indikator dimensi ini belum tersedia</h3>
                  <p className="mx-auto mt-1.5 max-w-md text-[10px] leading-5 text-muted-foreground">
                    Dimensi ini belum memiliki indikator baseline tervalidasi sehingga tidak dinilai. Tidak ada skor atau asumsi yang dibuat.
                  </p>
                </div>
              ) : (
                categoryQuestions.map((question, index) => (
                  <QuestionCard
                    key={question.id}
                    question={question}
                    index={index}
                    answer={answers[question.slug]}
                    disabled={readOnly || saving || submitting}
                    onChange={(value) => update(question.slug, value)}
                    onToggle={(value) => toggleMultiple(question.slug, value)}
                  />
                ))
              )}
            </div>

            <div className="mt-5 flex flex-col gap-3 border-t border-border/70 pt-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2">
                <Link href="/app" className="inline-flex items-center gap-2 rounded-full px-2 py-2 text-[10px] font-semibold text-muted-foreground hover:text-foreground">
                  <ArrowLeft className="size-3.5" /> Kembali ke ringkasan
                </Link>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row">
                {submitted ? (
                  <Link href="/business/assessment/result" className="inline-flex items-center justify-center gap-2 rounded-full bg-foreground px-4 py-2.5 text-[11px] font-semibold text-background">
                    Lihat Jawaban Tersimpan <ArrowRight className="size-3.5" />
                  </Link>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={saveDraft}
                      disabled={saving || submitting}
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-secondary px-4 py-2.5 text-[11px] font-semibold text-secondary-foreground disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {saving ? <Loader2 className="size-3.5 animate-spin" /> : <Save className="size-3.5" />}
                      {saving ? 'Menyimpan…' : 'Simpan Draft'}
                    </button>
                    <button
                      type="button"
                      onClick={submit}
                      disabled={saving || submitting}
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-foreground px-4 py-2.5 text-[11px] font-semibold text-background disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {submitting ? <Loader2 className="size-3.5 animate-spin" /> : <Send className="size-3.5" />}
                      {submitting ? 'Mengirim…' : 'Submit & Simpan Snapshot'}
                      {!submitting && <ArrowRight className="size-3.5" />}
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </UMoveShell>
  )
}

function QuestionCard({
  question,
  index,
  answer,
  disabled,
  onChange,
  onToggle,
}: {
  question: AssessmentIndicatorData
  index: number
  answer: string | string[] | undefined
  disabled: boolean
  onChange: (value: string) => void
  onToggle: (value: string) => void
}) {
  const helper = specialHelper(question)
  const multiple = question.type === 'multiple'

  return (
    <fieldset className="rounded-xl border border-border/80 bg-muted/30 p-3.5 sm:p-4">
      <legend className="sr-only">{question.question}</legend>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[9px] font-semibold text-secondary-foreground">{question.slug}</span>
        <span className="text-[9px] font-medium text-muted-foreground">Pertanyaan {index + 1}</span>
      </div>
      <h3 className="mt-2 text-[13px] font-semibold leading-5">{question.question}</h3>
      {helper && <p className="mt-1.5 text-[10px] leading-5 text-muted-foreground">{helper}</p>}

      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {question.options.map((option) => {
          const checked = multiple ? Array.isArray(answer) && answer.includes(option) : answer === option
          return (
            <button
              type="button"
              key={option}
              disabled={disabled}
              onClick={() => {
                if (multiple) onToggle(option)
                else onChange(option)
              }}
              aria-pressed={checked}
              className={`flex min-h-[40px] items-center justify-between gap-3 rounded-xl border px-3 py-2 text-left text-[11px] font-medium transition ${
                checked
                  ? 'border-primary bg-secondary text-secondary-foreground'
                  : 'border-border bg-card hover:border-primary/35 hover:bg-secondary/40'
              } disabled:cursor-not-allowed disabled:opacity-70`}
            >
              <span>{option}</span>
              {checked && <Check className="size-3.5 shrink-0" />}
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}
