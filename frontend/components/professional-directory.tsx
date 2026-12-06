'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Loader2, MapPin, RefreshCw, Sparkles } from 'lucide-react'
import { userInitials } from '@/lib/auth'
import {
  getProfessionals,
  profileErrorMessage,
  type DirectoryProfessional,
  type ServiceCategoryOption,
} from '@/lib/profile-api'

type ProfessionalDirectoryProps = {
  query: string
  categoryId: string
  onCategoryChange: (value: string) => void
  categories: ServiceCategoryOption[]
  categoriesLoading: boolean
  categoriesError: string
  onRetryCategories: () => void
}

export function ProfessionalDirectory({
  query,
  categoryId,
  onCategoryChange,
  categories,
  categoriesLoading,
  categoriesError,
  onRetryCategories,
}: ProfessionalDirectoryProps) {
  const [debouncedQuery, setDebouncedQuery] = useState(query)
  const [profiles, setProfiles] = useState<DirectoryProfessional[]>([])
  const [page, setPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQuery(query), 300)
    return () => window.clearTimeout(timer)
  }, [query])

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    setPage(1)

    getProfessionals({
      q: debouncedQuery,
      service_category_id: categoryId || undefined,
      page: 1,
      per_page: 12,
    })
      .then((result) => {
        if (!active) return
        setProfiles(result.professionals)
        setLastPage(result.meta.last_page)
      })
      .catch((caught) => {
        if (!active) return
        setError(profileErrorMessage(caught))
        setProfiles([])
        setLastPage(1)
      })
      .finally(() => { if (active) setLoading(false) })

    return () => { active = false }
  }, [debouncedQuery, categoryId, refreshKey])

  async function loadMore() {
    if (loadingMore || page >= lastPage) return

    const nextPage = page + 1
    setLoadingMore(true)

    try {
      const result = await getProfessionals({
        q: debouncedQuery,
        service_category_id: categoryId || undefined,
        page: nextPage,
        per_page: 12,
      })
      setProfiles((current) => [...current, ...result.professionals])
      setPage(nextPage)
      setLastPage(result.meta.last_page)
    } catch (caught) {
      setError(profileErrorMessage(caught))
    } finally {
      setLoadingMore(false)
    }
  }

  return (
    <section aria-labelledby="professionals-heading">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-primary">Direktori layanan profesional</p>
          <h2 id="professionals-heading" className="mt-1.5 font-serif text-[20px] font-semibold">Temukan freelancer</h2>
          <p className="mt-1.5 max-w-2xl text-[11px] leading-5 text-muted-foreground">Pencarian mencakup nama, judul layanan, bio, dan domisili. Kecocokan kategori mengikuti layanan aktif yang tercantum di profil.</p>
        </div>
        <label className="flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-2 text-[11px] sm:w-72">
          <span className="sr-only">Filter kategori layanan</span>
          <select
            value={categoryId}
            onChange={(event) => onCategoryChange(event.target.value)}
            disabled={categoriesLoading || !!categoriesError}
            className="min-w-0 flex-1 bg-transparent outline-none disabled:opacity-60"
          >
            <option value="">Semua kategori layanan</option>
            {categories.map((option) => <option key={option.id} value={option.id}>{option.name}</option>)}
          </select>
        </label>
      </div>

      {categoriesError && (
        <p role="alert" className="mt-4 text-xs text-destructive">
          Kategori belum tersedia.{' '}
          <button type="button" onClick={onRetryCategories} className="inline-flex items-center gap-1 font-semibold underline">
            <RefreshCw className="size-3" /> Coba lagi
          </button>
        </p>
      )}
      {!categoriesLoading && !categoriesError && categories.length === 0 && (
        <p role="status" className="mt-4 text-xs text-muted-foreground">Belum ada kategori layanan aktif.</p>
      )}

      {loading ? (
        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3" role="status" aria-label="Memuat freelancer">
          {[0, 1, 2].map((item) => (
            <div key={item} className="animate-pulse rounded-2xl border border-border bg-card p-5">
              <div className="flex items-start gap-3">
                <div className="size-12 rounded-xl bg-muted" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-2/3 rounded bg-muted" />
                  <div className="h-2.5 w-1/2 rounded bg-muted" />
                </div>
              </div>
              <div className="mt-5 h-2.5 w-full rounded bg-muted" />
              <div className="mt-2 h-2.5 w-4/5 rounded bg-muted" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div role="alert" className="mt-6 rounded-2xl border border-destructive/30 bg-destructive/5 p-6 text-sm">
          <p className="text-destructive">{error}</p>
          <button type="button" onClick={() => setRefreshKey((value) => value + 1)} className="mt-4 inline-flex items-center gap-2 rounded-xl border border-border bg-background px-4 py-2.5 text-xs font-semibold">
            <RefreshCw className="size-3.5" /> Coba lagi
          </button>
        </div>
      ) : profiles.length > 0 ? (
        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {profiles.map((profile) => <ProfessionalCard key={profile.id} profile={profile} />)}
        </div>
      ) : (
        <div className="mt-6 rounded-2xl border border-dashed border-border bg-card p-8 text-center">
          <Sparkles className="mx-auto size-5 text-primary" />
          <h3 className="mt-3 font-serif text-[17px] font-semibold">Belum ada profil yang cocok</h3>
          <p className="mx-auto mt-1.5 max-w-lg text-[12px] leading-5 text-muted-foreground">Belum ada layanan freelancer pada kategori atau kata kunci tersebut. Coba ubah filter, atau kembali setelah profil layanan tersedia.</p>
        </div>
      )}

      {!loading && !error && page < lastPage && (
        <button
          type="button"
          onClick={loadMore}
          disabled={loadingMore}
          className="mx-auto mt-6 inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-xs font-semibold disabled:opacity-60"
        >
          {loadingMore && <Loader2 className="size-3.5 animate-spin" />}
          {loadingMore ? 'Memuat...' : 'Muat lebih banyak'}
        </button>
      )}
    </section>
  )
}

function ProfessionalCard({ profile }: { profile: DirectoryProfessional }) {
  const categoryNames = Array.from(new Set(
    profile.services
      .map((service) => service.category?.name)
      .filter((name): name is string => Boolean(name))
  ))
  const skills = profile.skills ?? []

  return (
    <article className="flex h-full flex-col rounded-2xl border border-border bg-card p-4 shadow-[0_12px_32px_-36px_rgba(46,93,150,0.4)]">
      <div className="flex items-start gap-3">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-secondary font-serif text-base font-semibold text-primary">{userInitials(profile.name)}</span>
        <div className="min-w-0">
          <h3 className="truncate text-[13px] font-semibold">{profile.name}</h3>
          <p className="mt-1 text-[11px] text-muted-foreground">{profile.title || 'Freelancer'}</p>
          <p className="mt-1.5 flex items-center gap-1 text-[10px] text-muted-foreground"><MapPin className="size-3" />{profile.location || 'Domisili belum ditambahkan'}</p>
        </div>
      </div>
      <p className="mt-3 line-clamp-3 text-[11px] leading-5 text-muted-foreground">{profile.bio || profile.services[0]?.title || 'Deskripsi profil belum ditambahkan.'}</p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {categoryNames.length > 0 ? categoryNames.map((name) => <span key={name} className="rounded-full bg-secondary px-2.5 py-1 text-[10px] font-medium text-primary">{name}</span>) : <span className="text-[10px] text-muted-foreground">Belum mencantumkan kategori layanan</span>}
      </div>
      {skills.length > 0 && <p className="mt-2 line-clamp-1 text-[10px] text-muted-foreground">Keahlian: {skills.join(' · ')}</p>}
      <Link href={`/professionals/${encodeURIComponent(profile.id)}`} className="mt-auto inline-flex items-center gap-2 pt-4 text-[11px] font-semibold text-primary">
        Lihat layanan dan portofolio <ArrowRight className="size-3.5" />
      </Link>
    </article>
  )
}
