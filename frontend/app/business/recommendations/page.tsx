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
      <main className="min-h-screen bg-muted/35 px-5 py-6 sm:px-8 sm:py-10">
        <div className="mx-auto max-w-6xl">
          <Link href="/business/assessment/result" className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground">
            <ArrowLeft className="size-4" /> Kembali ke hasil penilaian
          </Link>

          <header className="mt-8 max-w-3xl">
            <div className="flex size-14 items-center justify-center rounded-2xl bg-secondary text-primary">
              <Sparkles className="size-6" />
            </div>
            <p className="mt-6 text-xs font-semibold uppercase tracking-[0.18em] text-primary">Tahap 2 · Rule-Based Recommendation</p>
            <h1 className="mt-3 font-serif text-4xl font-semibold">Rekomendasi Pengembangan</h1>
            <p className="mt-4 text-sm leading-6 text-muted-foreground">
              Tindakan pengembangan dan kategori layanan ditampilkan secara terpisah. Hasil hanya muncul jika aturan yang cocok sudah diaktifkan dan divalidasi.
            </p>
          </header>

          {!hasAssessment && (
            <div className="mt-8 flex flex-col items-start gap-4 rounded-2xl border border-border bg-background p-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <Lightbulb className="mt-0.5 size-5 shrink-0 text-primary" />
                <div>
                  <h2 className="font-semibold">Assessment belum tersedia</h2>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">Lengkapi assessment terlebih dahulu agar aturan dapat dicocokkan dengan jawabanmu.</p>
                </div>
              </div>
              <Link href="/business/assessment" className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground">
                Mulai assessment <ArrowRight className="size-4" />
              </Link>
            </div>
          )}

          <div className="mt-8 grid gap-6 lg:grid-cols-2">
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

          <div className="mt-6 flex items-start gap-3 rounded-2xl border border-border bg-background p-5">
            <Lightbulb className="mt-0.5 size-5 shrink-0 text-primary" />
            <p className="text-sm leading-6 text-muted-foreground">
              Aturan disimpan terpisah dari tampilan dan belum berisi pemetaan contoh. Tidak ada tindakan atau kategori layanan yang direka ketika aturan tervalidasi belum tersedia.
            </p>
          </div>

          <Link href="/app" className="mt-8 inline-flex items-center gap-2 rounded-xl border border-border bg-background px-4 py-3 text-sm font-semibold">
            <Compass className="size-4 text-primary" /> Kembali ke dashboard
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
    <section className="rounded-3xl border border-border bg-background p-6 sm:p-8">
      <h2 className="font-serif text-2xl font-semibold">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>
      {items.length > 0 ? (
        <ul className="mt-6 flex flex-col gap-4">
          {items.map((item) => (
            <li key={item.id} className="rounded-2xl bg-muted p-4">
              <h3 className="font-semibold">{item.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.description}</p>
              <p className="mt-3 text-xs leading-5 text-muted-foreground">{item.evidence}</p>
              {item.href && <Link href={item.href} className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary">Lihat freelancer yang sesuai <ArrowRight className="size-4" /></Link>}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-6 rounded-xl bg-muted p-4 text-sm leading-6 text-muted-foreground">{emptyMessage}</p>
      )}
    </section>
  )
}
