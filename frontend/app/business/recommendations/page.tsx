'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, Compass, Lightbulb, Sparkles } from 'lucide-react'
import { AuthenticatedShell } from '@/components/authenticated-shell'
import { getCurrentAssessment } from '@/lib/assessment-api'
import {
  AssessmentRecommendations,
  getAssessmentRecommendations,
} from '@/lib/recommendations'

export default function RecommendationsPage() {
  const [recommendations, setRecommendations] = useState<AssessmentRecommendations | null>(null)
  const [hasAssessment, setHasAssessment] = useState(false)

  useEffect(() => {
    let active = true

    getCurrentAssessment()
      .then((result) => {
        if (active) setHasAssessment(Boolean(result.assessment))
      })
      .catch(() => {
        if (active) setHasAssessment(false)
      })

    setRecommendations(getAssessmentRecommendations({}))

    return () => { active = false }
  }, [])

  const developmentActions = recommendations?.developmentActions ?? []
  const serviceCategories = recommendations?.professionalServiceCategories ?? []

  return (
    <AuthenticatedShell>
      <main className="min-h-0 px-5 py-6 sm:px-7 lg:px-9 lg:py-7">
        <div className="mx-auto max-w-[1280px]">
          <Link href="/business/assessment/result" className="inline-flex items-center gap-2 text-[11px] font-medium text-muted-foreground hover:text-foreground">
            <ArrowLeft className="size-3.5" /> Kembali ke hasil penilaian
          </Link>

          <header className="mt-5 max-w-3xl">
            <div className="flex size-11 items-center justify-center rounded-xl bg-secondary text-primary">
              <Sparkles className="size-5" />
            </div>
            <p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-primary">Tahap 2 · Rule-Based Recommendation</p>
            <h1 className="mt-2 font-serif text-[30px] font-bold tracking-[-0.04em] sm:text-[34px]">Rekomendasi Pengembangan</h1>
            <p className="mt-2 text-[13px] leading-6 text-muted-foreground">
              Tindakan pengembangan dan kategori layanan ditampilkan secara terpisah. Hasil hanya muncul jika aturan yang cocok sudah diaktifkan dan divalidasi.
            </p>
          </header>

          {!hasAssessment && (
            <div className="mt-6 flex flex-col items-start gap-4 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
              <div className="flex items-start gap-3">
                <Lightbulb className="mt-0.5 size-4 shrink-0 text-primary" />
                <div>
                  <h2 className="text-[13px] font-semibold">Assessment belum tersedia</h2>
                  <p className="mt-1 text-[11px] leading-5 text-muted-foreground">Lengkapi assessment terlebih dahulu agar aturan dapat dicocokkan dengan jawabanmu.</p>
                </div>
              </div>
              <Link href="/business/assessment" className="inline-flex shrink-0 items-center gap-2 rounded-full bg-foreground px-4 py-2 text-[11px] font-semibold text-background">
                Mulai assessment <ArrowRight className="size-3.5" />
              </Link>
            </div>
          )}

          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            <RecommendationSection
              title="Tindakan pengembangan"
              description="Langkah yang dapat dipertimbangkan berdasarkan aturan yang cocok dengan jawaban assessment."
              emptyMessage="Belum ada aturan tindakan yang aktif, tervalidasi, dan cocok dengan jawaban assessment."
              items={developmentActions.map(({ rule, evidence }) => ({
                id: rule.id,
                title: rule.action.title,
                description: rule.action.description,
                evidence,
              }))}
            />
            <RecommendationSection
              title="Kategori layanan profesional"
              description="Pilih kategori untuk melihat freelancer yang menawarkan layanan dengan kategori yang sama."
              emptyMessage="Belum ada kategori layanan profesional tervalidasi yang cocok dengan jawaban assessment."
              items={serviceCategories.map(({ rule, evidence }) => ({
                id: `${rule.id}-service`,
                title: rule.serviceCategory.name,
                description: 'Kategori layanan yang dipetakan ke aturan rekomendasi ini.',
                evidence,
                href: `/discover?type=professionals&category=${encodeURIComponent(rule.serviceCategory.id)}`,
              }))}
            />
          </div>

          <div className="mt-4 flex items-start gap-3 rounded-2xl border border-border bg-card p-4">
            <Lightbulb className="mt-0.5 size-4 shrink-0 text-primary" />
            <p className="text-[11px] leading-5 text-muted-foreground">
              Aturan disimpan terpisah dari tampilan dan belum berisi pemetaan contoh. Tidak ada tindakan atau kategori layanan yang direka ketika aturan tervalidasi belum tersedia.
            </p>
          </div>

          <Link href="/app" className="mt-5 inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2.5 text-[11px] font-semibold">
            <Compass className="size-3.5 text-primary" /> Kembali ke dashboard
          </Link>
        </div>
      </main>
    </AuthenticatedShell>
  )
}

function RecommendationSection({
  title,
  description,
  emptyMessage,
  items,
}: {
  title: string
  description: string
  emptyMessage: string
  items: { id: string; title: string; description: string; evidence: string; href?: string }[]
}) {
  return (
    <section className="rounded-2xl border border-border bg-card p-4 shadow-[0_12px_32px_-36px_rgba(46,93,150,0.4)] sm:p-5">
      <h2 className="font-serif text-[18px] font-semibold">{title}</h2>
      <p className="mt-1.5 text-[11px] leading-5 text-muted-foreground">{description}</p>
      {items.length > 0 ? (
        <ul className="mt-4 flex flex-col gap-3">
          {items.map((item) => (
            <li key={item.id} className="rounded-xl bg-muted/70 p-4">
              <h3 className="text-[12px] font-semibold">{item.title}</h3>
              <p className="mt-1.5 text-[11px] leading-5 text-muted-foreground">{item.description}</p>
              <p className="mt-2 text-[10px] leading-5 text-muted-foreground">{item.evidence}</p>
              {item.href && <Link href={item.href} className="mt-3 inline-flex items-center gap-2 text-[11px] font-semibold text-primary">Lihat freelancer yang sesuai <ArrowRight className="size-3.5" /></Link>}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 rounded-xl bg-muted/70 p-4 text-[11px] leading-5 text-muted-foreground">{emptyMessage}</p>
      )}
    </section>
  )
}
