'use client'

import { useCallback, useEffect, useState } from 'react'
import { RefreshCw } from 'lucide-react'
import { UMoveShell } from '@/components/umove-shell'
import { DiscoverHeader, MarketplaceFeed, MarketplaceSidebar } from '@/components/marketplace-feed'
import { ProfessionalDirectory } from '@/components/professional-directory'
import { getServiceCategories, profileErrorMessage, type ServiceCategoryOption } from '@/lib/profile-api'

export default function DiscoverPage() {
  const [query, setQuery] = useState('')
  const [initialFilter, setInitialFilter] = useState('Semua')
  const [activeView, setActiveView] = useState<'feed' | 'professionals'>('feed')
  const [categoryId, setCategoryId] = useState('')
  const [categories, setCategories] = useState<ServiceCategoryOption[]>([])
  const [categoriesLoading, setCategoriesLoading] = useState(true)
  const [categoriesError, setCategoriesError] = useState('')
  const [categoriesAttempt, setCategoriesAttempt] = useState(0)

  const retryCategories = useCallback(() => {
    setCategoriesAttempt((value) => value + 1)
  }, [])

  useEffect(() => {
    let active = true
    setCategoriesLoading(true)
    setCategoriesError('')

    getServiceCategories()
      .then((result) => { if (active) setCategories(result.categories) })
      .catch((caught) => { if (active) setCategoriesError(profileErrorMessage(caught)) })
      .finally(() => { if (active) setCategoriesLoading(false) })

    return () => { active = false }
  }, [categoriesAttempt])

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const professionalsView = params.get('type') === 'professionals'
    const type = params.get('type')

    setActiveView(professionalsView ? 'professionals' : 'feed')
    setCategoryId(params.get('category') ?? '')
    setInitialFilter(
      professionalsView
        ? 'Semua'
        : type === 'need'
          ? 'Kebutuhan'
          : type === 'service'
            ? 'Layanan'
            : type === 'info' || type === 'general'
              ? 'Info'
              : type === 'promo'
                ? 'Promo'
                : 'Semua'
    )
  }, [])

  return (
    <UMoveShell>
      <section className="min-w-0 px-5 py-6 sm:px-7 lg:px-9 lg:py-7">
        <DiscoverHeader query={query} onQueryChange={setQuery} />

        <div className="mt-5 flex gap-2" aria-label="Pilih jenis hasil">
          <button
            type="button"
            aria-pressed={activeView === 'feed'}
            onClick={() => setActiveView('feed')}
            className={`rounded-full px-4 py-2 text-[12px] font-semibold ${activeView === 'feed' ? 'bg-foreground text-background shadow-sm' : 'bg-card text-muted-foreground ring-1 ring-border hover:text-foreground'}`}
          >
            Feed
          </button>
          <button
            type="button"
            aria-pressed={activeView === 'professionals'}
            onClick={() => setActiveView('professionals')}
            className={`rounded-full px-4 py-2 text-[12px] font-semibold ${activeView === 'professionals' ? 'bg-foreground text-background shadow-sm' : 'bg-card text-muted-foreground ring-1 ring-border hover:text-foreground'}`}
          >
            Freelancer
          </button>
        </div>

        {categoriesError ? (
          <div role="alert" className="mt-4 flex flex-col gap-2 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-[11px] text-destructive sm:flex-row sm:items-center sm:justify-between">
            <span>Kategori layanan belum dapat dimuat. Postingan Kebutuhan dan Layanan mungkin belum bisa dibuat.</span>
            <button type="button" onClick={retryCategories} className="inline-flex items-center gap-1 font-semibold underline">
              <RefreshCw className="size-3" /> Coba lagi
            </button>
          </div>
        ) : null}
        {!categoriesLoading && !categoriesError && categories.length === 0 ? (
          <div role="status" className="mt-4 rounded-xl border border-border bg-card px-4 py-3 text-[11px] text-muted-foreground">
            Belum ada kategori layanan aktif. Postingan Kebutuhan dan Layanan belum dapat dibuat.
          </div>
        ) : null}

        {activeView === 'professionals' ? (
          <div className="mt-6">
            <ProfessionalDirectory
              query={query}
              categoryId={categoryId}
              onCategoryChange={setCategoryId}
              categories={categories}
              categoriesLoading={categoriesLoading}
              categoriesError={categoriesError}
              onRetryCategories={retryCategories}
            />
          </div>
        ) : (
          <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1fr)_290px]">
            <MarketplaceFeed
              query={query}
              initialFilter={initialFilter}
              categoryId={categoryId}
              onCategoryChange={setCategoryId}
              categories={categories}
              categoriesLoading={categoriesLoading}
              categoriesError={categoriesError}
              onRetryCategories={retryCategories}
            />
            <MarketplaceSidebar
              categories={categories}
              categoryId={categoryId}
              onCategoryChange={setCategoryId}
              onOpenFreelancers={() => setActiveView('professionals')}
            />
          </div>
        )}
      </section>
    </UMoveShell>
  )
}
