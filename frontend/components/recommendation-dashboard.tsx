'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { ArrowRight, Compass, Sparkles } from 'lucide-react'
import { getStoredAnswers } from '@/lib/assessment'
import {
  AssessmentRecommendations,
  getAssessmentRecommendations,
} from '@/lib/recommendations'

function useAssessmentRecommendations() {
  const [recommendations, setRecommendations] = useState<AssessmentRecommendations | null>(null)

  useEffect(() => {
    setRecommendations(getAssessmentRecommendations(getStoredAnswers()))
  }, [])

  return recommendations
}

export function RecommendationHighlight() {
  const recommendations = useAssessmentRecommendations()
  const firstAction = recommendations?.developmentActions[0]

  return (
    <section className="rounded-2xl border border-border bg-card p-6 sm:p-7">
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
          <Sparkles className="size-5" />
        </span>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Langkah terbaik berikutnya</p>
          <h2 className="mt-3 font-serif text-2xl font-semibold">
            {firstAction?.rule.action.title ?? 'Rekomendasi berbasis assessment'}
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
            {firstAction?.rule.action.description ??
              'Belum ada aturan rekomendasi tervalidasi yang cocok dengan jawaban assessment saat ini.'}
          </p>
        </div>
      </div>
      {firstAction && <p className="mt-5 text-xs leading-5 text-muted-foreground">{firstAction.evidence}</p>}
      <Link
        href="/business/recommendations"
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground"
      >
        Tinjau rekomendasi <ArrowRight className="size-4" />
      </Link>
    </section>
  )
}

export function RecommendationPreview() {
  const recommendations = useAssessmentRecommendations()
  const actionMatches = recommendations?.developmentActions ?? []
  const serviceMatches = recommendations?.professionalServiceCategories ?? []
  const hasMatches = actionMatches.length > 0

  return (
    <section className="mt-8">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Rekomendasi untukmu</p>
          <h2 className="mt-2 font-serif text-3xl font-semibold">Langkah dari jawaban assessment</h2>
        </div>
        <Link href="/business/recommendations" className="inline-flex items-center gap-1 text-sm font-semibold text-primary">
          Lihat semua <ArrowRight className="size-4" />
        </Link>
      </div>

      {hasMatches ? (
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {actionMatches.map(({ rule, evidence }) => (
            <article key={rule.id} className="rounded-2xl border border-border bg-card p-5">
              <h3 className="font-serif text-xl font-semibold">{rule.action.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{rule.action.description}</p>
              <p className="mt-4 text-xs leading-5 text-muted-foreground">{evidence}</p>
              <div className="mt-5 flex items-center gap-2 border-t border-border pt-4 text-sm">
                <Compass className="size-4 text-primary" />
                <span className="text-muted-foreground">Kategori layanan:</span>
                <span className="font-medium">{serviceMatches.find((item) => item.rule.id === rule.id)?.rule.serviceCategory.name}</span>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="mt-5 rounded-2xl border border-dashed border-border bg-card p-6">
          <p className="text-sm font-semibold">Belum ada rekomendasi yang dapat ditampilkan.</p>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Rekomendasi hanya muncul dari aturan IF–THEN yang aktif dan tervalidasi. Saat ini belum ada aturan yang cocok.
          </p>
        </div>
      )}
    </section>
  )
}
