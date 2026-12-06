'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import {
  ArrowRight,
  Handshake,
  Loader2,
  Plus,
  Sparkles,
} from 'lucide-react'
import {
  assessmentErrorMessage,
  getAssessmentIndicators,
  getCurrentAssessment,
  type AssessmentDimensionData,
  type AssessmentSession,
} from '@/lib/assessment-api'
import type { AuthUser } from '@/lib/auth'
import { getBusinessProfile, profileErrorMessage, type BusinessProfile } from '@/lib/profile-api'

const shortDimension: Record<string, string> = {
  produk: 'Produk',
  branding: 'Brand',
  pemasaran: 'Pasar',
  keuangan: 'Keuangan',
  operasional: 'Ops',
  digital: 'Digital',
  legalitas: 'Legal',
}

type DashboardData = {
  profile: BusinessProfile | null
  dimensions: AssessmentDimensionData[]
  assessment: AssessmentSession | null
}

export function DashboardOverview({ user }: { user: AuthUser | null }) {
  const [data, setData] = useState<DashboardData>({ profile: null, dimensions: [], assessment: null })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')

    Promise.all([getBusinessProfile(), getAssessmentIndicators(), getCurrentAssessment()])
      .then(([profileResponse, indicatorResponse, assessmentResponse]) => {
        if (!active) return
        setData({
          profile: profileResponse.profile,
          dimensions: indicatorResponse.dimensions,
          assessment: assessmentResponse.assessment,
        })
      })
      .catch((caught) => {
        if (!active) return
        setError(
          caught instanceof Error && caught.message
            ? profileErrorMessage(caught)
            : assessmentErrorMessage(caught),
        )
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const baselineCount = useMemo(
    () => data.dimensions.reduce((total, dimension) => total + dimension.indicators.length, 0),
    [data.dimensions],
  )
  const activeDimensions = useMemo(
    () => data.dimensions.filter((dimension) => dimension.indicators.length > 0),
    [data.dimensions],
  )
  const financeDimension = data.dimensions.find((dimension) => dimension.slug === 'keuangan')
  const summaryDimensions = useMemo(() => {
    const preferredSlugs = ['digital', 'branding', 'keuangan']
    const ordered = preferredSlugs
      .map((slug) => data.dimensions.find((dimension) => dimension.slug === slug))
      .filter((dimension): dimension is AssessmentDimensionData => Boolean(dimension))

    for (const dimension of data.dimensions) {
      if (ordered.length >= 3) break
      if (!ordered.some((item) => item.id === dimension.id)) ordered.push(dimension)
    }

    return ordered.slice(0, 3)
  }, [data.dimensions])

  const firstName = user?.name.trim().split(/\s+/)[0] ?? 'Pengguna'
  const businessName = data.profile?.business_name ?? 'Usaha Anda'
  const submitted = data.assessment?.status === 'submitted'
  const hasAssessment = Boolean(data.assessment)
  const snapshotLabel = submitted ? 'Snapshot Tersimpan' : hasAssessment ? 'Draft Tersimpan' : 'Belum Tersedia'
  const snapshotTitle = submitted
    ? 'Snapshot Menunggu Aturan Aktif'
    : hasAssessment
      ? 'Menunggu Submit & Aturan Aktif'
      : 'Assessment Belum Dimulai'
  const snapshotText = submitted
    ? 'Jawaban sudah tersimpan sebagai snapshot. Analisis dan rekomendasi tetap menunggu aturan IF–THEN tervalidasi.'
    : hasAssessment
      ? 'Lengkapi dan submit assessment untuk membentuk snapshot. Analisis hanya dibaca setelah aturan IF–THEN disetujui.'
      : 'Mulai assessment untuk memetakan kondisi usaha pada tujuh dimensi. Tidak ada skor atau prioritas yang dibuat tanpa aturan tervalidasi.'
  const validationStatus =
    data.dimensions.flatMap((dimension) => dimension.indicators)[0]?.validation_status ?? 'needs-validation'

  return (
    <section className="min-w-0 px-5 py-7 sm:px-7 lg:px-10 lg:py-9">
      <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <h1 className="font-serif text-[34px] font-bold tracking-[-0.045em] sm:text-[42px]">
            Selamat Datang, {firstName}!
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
            {loading ? 'Memuat ringkasan usaha…' : `${businessName} — Ringkasan status assessment, aturan analisis, dan kolaborasi.`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 sm:gap-6">
          <div className="min-w-[112px]">
            <p className="text-[11px] font-medium text-muted-foreground">Indikator Baseline</p>
            <p className="mt-1 font-serif text-3xl font-bold leading-none">
              {loading ? '—' : baselineCount} <span className="text-sm font-medium text-muted-foreground">indikator</span>
            </p>
          </div>
          <div className="min-w-[112px]">
            <p className="text-[11px] font-medium text-muted-foreground">Kolaborasi Disepakati</p>
            <p className="mt-1 font-serif text-3xl font-bold leading-none text-muted-foreground">—</p>
          </div>
          <Link
            href="/business/assessment"
            className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-sm"
          >
            <Plus className="size-4" />
            {hasAssessment ? 'Lanjutkan Analisis' : 'Mulai Analisis'}
          </Link>
        </div>
      </div>

      {error && (
        <div role="alert" className="mt-6 rounded-2xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      <div className="mt-7 grid gap-4 lg:grid-cols-3">
        <article className="rounded-[1.35rem] border border-white/70 bg-card p-5 shadow-[0_16px_44px_-38px_rgba(29,58,95,0.45)] sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <h2 className="font-serif text-xl font-semibold">Status Snapshot</h2>
            <span className={`rounded-full px-3 py-1 text-[11px] font-semibold ${submitted ? 'bg-accent text-accent-foreground' : hasAssessment ? 'bg-secondary text-secondary-foreground' : 'bg-[#fbf0d4] text-[#7a5b17]'}`}>
              {snapshotLabel}
            </span>
          </div>
          <div className="mt-5 rounded-xl bg-muted px-4 py-4">
            <p className="font-semibold">{loading ? 'Memuat status…' : snapshotTitle}</p>
            <p className="mt-2 text-xs leading-5 text-muted-foreground">{snapshotText}</p>
          </div>
          <div className="mt-5 flex items-center justify-between gap-3 text-xs">
            <span className="text-muted-foreground">Assessment Terakhir</span>
            <span className="font-semibold">{submitted ? 'Sudah submit' : hasAssessment ? 'Draft tersimpan' : 'Belum ada'}</span>
          </div>
        </article>

        <article className="rounded-[1.35rem] border border-white/70 bg-secondary/80 p-5 shadow-[0_16px_44px_-38px_rgba(29,58,95,0.45)] sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <h2 className="font-serif text-xl font-semibold">Cakupan 7 Dimensi</h2>
            <Link href="/business/assessment" className="rounded-full bg-card px-3 py-1 text-[11px] font-semibold text-secondary-foreground">
              Isi Form
            </Link>
          </div>
          <div className="mt-5 rounded-xl bg-card px-4 py-3.5">
            <div className="flex items-start justify-between gap-3">
              <p className="text-sm font-semibold leading-5">
                {loading ? 'Memuat dimensi…' : `${activeDimensions.length} Dimensi Aktif`}
              </p>
              <p className="shrink-0 text-xs font-semibold text-muted-foreground">
                {loading ? '—' : `${baselineCount} ind.`}
              </p>
            </div>
            <p className="mt-2 text-[11px] leading-5 text-muted-foreground">
              {activeDimensions.map((dimension) => shortDimension[dimension.slug] ?? dimension.label).join(', ') || 'Belum ada dimensi aktif'}
            </p>
          </div>
          <div className="mt-2.5 flex items-center justify-between gap-3 rounded-xl bg-[#fbf0d4]/85 px-4 py-3.5 text-[#7a5b17]">
            <span className="text-sm font-semibold">Dimensi Keuangan</span>
            <span className="text-[11px] font-semibold">
              {financeDimension ? `Belum dinilai (${financeDimension.indicators.length} ind.)` : 'Belum tersedia'}
            </span>
          </div>
          <p className="mt-4 text-[11px] leading-5 text-muted-foreground">
            Seluruh indikator baseline berstatus {validationStatus}. Tidak ada skor numerik atau prioritas yang dibuat tanpa aturan tervalidasi.
          </p>
        </article>

        <article className="rounded-[1.35rem] border border-white/70 bg-card p-5 shadow-[0_16px_44px_-38px_rgba(29,58,95,0.45)] sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <h2 className="font-serif text-xl font-semibold">Temukan & Feed</h2>
            <span className="rounded-full bg-accent px-3 py-1 text-[11px] font-semibold text-accent-foreground">Temukan Aktif</span>
          </div>
          <div className="mt-5 space-y-3 text-xs leading-5">
            <p>
              <span className="font-semibold">Rekomendasi Tindakan & Layanan:</span>{' '}
              <span className="text-muted-foreground">Menunggu aturan IF–THEN dan pemetaan layanan tervalidasi.</span>
            </p>
            <p>
              <span className="font-semibold">Temukan:</span>{' '}
              <span className="text-muted-foreground">Jelajahi feed info, promo, kebutuhan, layanan freelancer, atau buat posting baru.</span>
            </p>
          </div>
          <div className="mt-5 flex items-center gap-2 rounded-xl bg-secondary px-4 py-3 text-secondary-foreground">
            <Sparkles className="size-4 shrink-0" />
            <span className="text-[11px] leading-5">Feed dan direktori terhubung ke data nyata komunitas U-MOVE.</span>
          </div>
          <Link href="/discover" className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground">
            Buka Halaman Temukan <ArrowRight className="size-3.5" />
          </Link>
        </article>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.65fr_1fr]">
        <section className="rounded-[1.35rem] border border-white/70 bg-secondary/80 p-5 shadow-[0_16px_44px_-38px_rgba(29,58,95,0.45)] sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <h2 className="font-serif text-xl font-semibold">Status Analisis & Rekomendasi Dimensi</h2>
            <Link href="/business/recommendations" className="shrink-0 text-[11px] font-semibold text-primary hover:underline">
              Buka Hasil Analisis
            </Link>
          </div>

          <div className="mt-4 overflow-hidden rounded-xl bg-card">
            <div className="hidden grid-cols-[1.2fr_0.7fr_1fr_1fr] gap-3 border-b border-border/70 px-5 py-3 text-[11px] font-semibold text-muted-foreground sm:grid">
              <span>Dimensi</span>
              <span>Indikator</span>
              <span>Status Analisis</span>
              <span>Rekomendasi Layanan</span>
            </div>
            <div className="divide-y divide-border/60">
              {loading ? (
                <div className="flex items-center gap-2 px-5 py-6 text-sm text-muted-foreground">
                  <Loader2 className="size-4 animate-spin" /> Memuat dimensi…
                </div>
              ) : summaryDimensions.length === 0 ? (
                <div className="px-5 py-6 text-sm text-muted-foreground">Dimensi assessment belum tersedia.</div>
              ) : (
                summaryDimensions.map((dimension) => {
                  const hasIndicators = dimension.indicators.length > 0
                  return (
                    <div key={dimension.id} className="grid gap-2 px-5 py-3.5 sm:grid-cols-[1.2fr_0.7fr_1fr_1fr] sm:items-center sm:gap-3">
                      <p className="text-sm font-semibold">{dimension.label}</p>
                      <p className="text-xs text-muted-foreground">{dimension.indicators.length} indikator</p>
                      <div>
                        <span className={`inline-flex rounded-full px-3 py-1 text-[11px] font-semibold ${hasIndicators ? 'bg-secondary text-secondary-foreground' : 'bg-[#fbf0d4] text-[#7a5b17]'}`}>
                          {hasIndicators ? 'Belum dapat dianalisis' : 'Belum dinilai'}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">{hasIndicators ? 'Menunggu aturan aktif' : 'Indikator belum tersedia'}</p>
                    </div>
                  )
                })
              )}
            </div>
          </div>
        </section>

        <section className="rounded-[1.35rem] border border-white/70 bg-card p-5 shadow-[0_16px_44px_-38px_rgba(29,58,95,0.45)] sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <h2 className="font-serif text-xl font-semibold">Status Kolaborasi</h2>
            <Link href="/projects" className="text-[11px] font-semibold text-muted-foreground hover:text-foreground">Kelola</Link>
          </div>
          <div className="mt-5 rounded-xl border border-dashed border-border bg-muted/60 px-4 py-6 text-center">
            <span className="mx-auto flex size-11 items-center justify-center rounded-full bg-secondary text-primary">
              <Handshake className="size-5" />
            </span>
            <p className="mt-4 text-sm font-semibold">Belum ada kolaborasi aktif</p>
            <p className="mt-2 text-[11px] leading-5 text-muted-foreground">
              Kolaborasi yang disepakati akan tampil di sini setelah tersedia di Workspace.
            </p>
            <Link href="/discover" className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-primary">
              Temukan profesional <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </section>
      </div>
    </section>
  )
}
