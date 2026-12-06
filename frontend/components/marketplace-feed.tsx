'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Loader2, MapPin, RefreshCw, Search, Sparkles } from 'lucide-react'
import { PostFormModal } from '@/components/post-form-modal'
import { PostTypeBadge } from '@/components/post-type-badge'
import { userInitials } from '@/lib/auth'
import { useAuthUser } from '@/lib/use-auth-user'
import {
  getPosts,
  postAuthorProfileHref,
  postErrorMessage,
  postModeLabels,
  type Post,
  type PostType,
} from '@/lib/post-api'
import type { ServiceCategoryOption } from '@/lib/profile-api'

const filterOptions = ['Semua', 'Info', 'Promo', 'Kebutuhan', 'Layanan'] as const

const typeForFilter: Record<string, PostType | undefined> = {
  Semua: undefined,
  Info: 'info',
  Promo: 'promo',
  Kebutuhan: 'need',
  Layanan: 'service',
}

type MarketplaceFeedProps = {
  query?: string
  initialFilter?: string
  categoryId: string
  onCategoryChange: (value: string) => void
  categories: ServiceCategoryOption[]
  categoriesLoading: boolean
  categoriesError: string
  onRetryCategories: () => void
}

export function MarketplaceFeed({
  query = '',
  initialFilter = 'Semua',
  categoryId,
  onCategoryChange,
  categories,
  categoriesLoading,
  categoriesError,
  onRetryCategories,
}: MarketplaceFeedProps) {
  const user = useAuthUser()
  const [activeFilter, setActiveFilter] = useState(initialFilter)
  const [debouncedQuery, setDebouncedQuery] = useState(query)
  const [items, setItems] = useState<Post[]>([])
  const [page, setPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)
  const [composerOpen, setComposerOpen] = useState(false)

  useEffect(() => {
    setActiveFilter(initialFilter)
  }, [initialFilter])

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQuery(query), 300)
    return () => window.clearTimeout(timer)
  }, [query])

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    setPage(1)

    getPosts({
      q: debouncedQuery,
      type: typeForFilter[activeFilter],
      service_category_id: categoryId || undefined,
      page: 1,
      per_page: 12,
    })
      .then((result) => {
        if (!active) return
        setItems(result.posts)
        setLastPage(result.meta.last_page)
      })
      .catch((caught) => {
        if (!active) return
        setError(postErrorMessage(caught))
        setItems([])
        setLastPage(1)
      })
      .finally(() => { if (active) setLoading(false) })

    return () => { active = false }
  }, [debouncedQuery, activeFilter, categoryId, refreshKey])

  async function loadMore() {
    if (loadingMore || page >= lastPage) return

    const nextPage = page + 1
    setLoadingMore(true)

    try {
      const result = await getPosts({
        q: debouncedQuery,
        type: typeForFilter[activeFilter],
        service_category_id: categoryId || undefined,
        page: nextPage,
        per_page: 12,
      })
      setItems((current) => [...current, ...result.posts])
      setPage(nextPage)
      setLastPage(result.meta.last_page)
    } catch (caught) {
      setError(postErrorMessage(caught))
    } finally {
      setLoadingMore(false)
    }
  }

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="rounded-2xl border border-border bg-card p-4 shadow-[0_12px_32px_-36px_rgba(46,93,150,0.45)]">
        <div className="flex items-center gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary text-[10px] font-semibold text-primary">
            {user ? userInitials(user.name) : '?'}
          </span>
          <button
            type="button"
            onClick={() => setComposerOpen(true)}
            className="flex-1 rounded-xl bg-muted px-3.5 py-2.5 text-left text-[12px] text-muted-foreground hover:bg-secondary"
          >
            Bagikan informasi, promosi, kebutuhan, atau layanan...
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card p-3.5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="filter-scroll -mx-1 min-w-0 overflow-x-auto px-1 pb-1" aria-label="Filter jenis postingan">
            <div className="flex w-max min-w-full gap-2">
              {filterOptions.map((filter) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setActiveFilter(filter)}
                  className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-semibold ${
                    activeFilter === filter
                      ? 'bg-foreground text-background shadow-sm'
                      : 'bg-background text-muted-foreground ring-1 ring-border hover:bg-secondary hover:text-foreground'
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>

          <label className="flex items-center gap-2 rounded-xl border border-border bg-background px-3 py-2 text-xs sm:w-56">
            <span className="sr-only">Filter kategori layanan</span>
            <select
              value={categoryId}
              onChange={(event) => onCategoryChange(event.target.value)}
              disabled={categoriesLoading || !!categoriesError}
              className="min-w-0 flex-1 bg-transparent outline-none disabled:opacity-60"
            >
              <option value="">Semua kategori</option>
              {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
            </select>
          </label>
        </div>

        {categoriesError && (
          <p role="alert" className="mt-3 text-xs text-destructive">
            Kategori belum tersedia.{' '}
            <button type="button" onClick={onRetryCategories} className="inline-flex items-center gap-1 font-semibold underline">
              <RefreshCw className="size-3" /> Coba lagi
            </button>
          </p>
        )}
        {!categoriesLoading && !categoriesError && categories.length === 0 && (
          <p role="status" className="mt-3 text-xs text-muted-foreground">Belum ada kategori layanan aktif.</p>
        )}
      </div>

      {loading ? (
        <div className="space-y-4" role="status" aria-label="Memuat feed">
          {[0, 1].map((item) => (
            <div key={item} className="animate-pulse rounded-2xl border border-border bg-card p-5">
              <div className="flex items-center gap-3">
                <div className="size-10 rounded-full bg-muted" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-1/3 rounded bg-muted" />
                  <div className="h-2.5 w-1/2 rounded bg-muted" />
                </div>
              </div>
              <div className="mt-5 h-4 w-2/3 rounded bg-muted" />
              <div className="mt-3 h-2.5 w-full rounded bg-muted" />
              <div className="mt-2 h-2.5 w-5/6 rounded bg-muted" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div role="alert" className="rounded-2xl border border-destructive/30 bg-destructive/5 p-5 text-[12px]">
          <p className="text-destructive">{error}</p>
          <button type="button" onClick={() => setRefreshKey((value) => value + 1)} className="mt-3 inline-flex items-center gap-2 rounded-xl border border-border bg-background px-3.5 py-2 text-[11px] font-semibold">
            <RefreshCw className="size-3.5" /> Coba lagi
          </button>
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center">
          <Sparkles className="mx-auto size-5 text-primary" />
          <p className="mt-3 font-serif text-[17px] font-semibold">Belum ada postingan yang sesuai.</p>
          <p className="mt-1.5 text-[12px] text-muted-foreground">Coba ubah filter, kategori, atau kata pencarianmu.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((post) => <PostCard key={post.id} post={post} />)}
        </div>
      )}

      {!loading && !error && page < lastPage && (
        <button
          type="button"
          onClick={loadMore}
          disabled={loadingMore}
          className="mx-auto inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-xs font-semibold disabled:opacity-60"
        >
          {loadingMore && <Loader2 className="size-3.5 animate-spin" />}
          {loadingMore ? 'Memuat...' : 'Muat lebih banyak'}
        </button>
      )}

      <PostFormModal
        open={composerOpen}
        mode="create"
        onClose={() => setComposerOpen(false)}
        onSaved={() => {
          setComposerOpen(false)
          setRefreshKey((value) => value + 1)
        }}
      />
    </div>
  )
}

function PostCard({ post }: { post: Post }) {
  const profileHref = postAuthorProfileHref(post.author)

  return (
    <article className="rounded-2xl border border-border bg-card p-4 shadow-[0_12px_32px_-36px_rgba(46,93,150,0.4)] sm:p-5">
      <div className="flex items-start gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary text-[10px] font-semibold text-primary">
          {userInitials(post.author.name)}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            {profileHref ? (
              <Link href={profileHref} className="text-[12px] font-semibold hover:text-primary">{post.author.name}</Link>
            ) : (
              <span className="text-[12px] font-semibold">{post.author.name}</span>
            )}
            <span className="rounded-full bg-muted px-2 py-0.5 text-[9px] text-muted-foreground">
              {post.author.role === 'freelancer' ? 'Freelancer' : 'UMKM'}
            </span>
          </div>
          <p className="mt-1 flex flex-wrap items-center gap-x-1 text-[10px] text-muted-foreground">
            <span>{post.author.headline || 'Pelaku usaha'}</span>
            {post.author.location && <><span>·</span><span className="inline-flex items-center gap-0.5"><MapPin className="size-3" />{post.author.location}</span></>}
            {post.created_at && <><span>·</span><span>{formatDate(post.created_at)}</span></>}
          </p>

          <div className="mt-3.5">
            <PostTypeBadge type={post.type} />
            <h2 className="mt-2.5 font-serif text-[17px] font-semibold leading-tight">{post.title}</h2>
            <p className="mt-1.5 line-clamp-3 text-[12px] leading-5 text-muted-foreground">{post.body}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {post.category && <span className="rounded-full bg-secondary px-2.5 py-1 text-[10px] font-medium text-primary">{post.category}</span>}
              {post.skills.map((skill) => <span key={skill} className="rounded-full bg-muted px-2.5 py-1 text-[10px] text-muted-foreground">{skill}</span>)}
              {post.budget && <span className="rounded-full bg-muted px-2.5 py-1 text-[10px] text-muted-foreground">{post.budget}</span>}
              {post.deadline && <span className="rounded-full bg-muted px-2.5 py-1 text-[10px] text-muted-foreground">Deadline: {post.deadline}</span>}
              {post.mode && <span className="rounded-full bg-muted px-2.5 py-1 text-[10px] text-muted-foreground">{postModeLabels[post.mode]}</span>}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-3.5">
            <Link href={`/discover/${post.id}`} className="inline-flex items-center gap-2 rounded-full bg-foreground px-3.5 py-2 text-[11px] font-semibold text-background">
              Lihat Detail <ArrowRight className="size-3.5" />
            </Link>
            {profileHref && (
              <Link href={profileHref} className="inline-flex items-center gap-2 rounded-full border border-border px-3.5 py-2 text-[11px] font-semibold">
                Lihat Profil
              </Link>
            )}
          </div>
        </div>
      </div>
    </article>
  )
}

export function MarketplaceSidebar({
  categories,
  categoryId,
  onCategoryChange,
  onOpenFreelancers,
}: {
  categories: ServiceCategoryOption[]
  categoryId: string
  onCategoryChange: (value: string) => void
  onOpenFreelancers: () => void
}) {
  return (
    <aside className="flex flex-col gap-4">
      <div className="rounded-2xl border border-border bg-card p-4">
        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-primary">Jelajahi freelancer</p>
        <p className="mt-2 text-[11px] leading-5 text-muted-foreground">Temukan profesional berdasarkan nama, layanan, bio, dan domisili.</p>
        <button type="button" onClick={onOpenFreelancers} className="mt-2.5 inline-flex items-center gap-2 text-[11px] font-semibold text-primary">
          Buka direktori <ArrowRight className="size-3.5" />
        </button>
      </div>

      <div className="rounded-2xl border border-border bg-card p-4">
        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-primary">Kategori populer</p>
        {categories.length > 0 ? (
          <div className="mt-4 flex flex-wrap gap-2">
            {categories.slice(0, 6).map((category) => (
              <button
                key={category.id}
                type="button"
                onClick={() => onCategoryChange(String(category.id) === categoryId ? '' : String(category.id))}
                className={`rounded-full px-2.5 py-1.5 text-xs ${String(category.id) === categoryId ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-secondary hover:text-primary'}`}
              >
                {category.name}
              </button>
            ))}
          </div>
        ) : (
          <p className="mt-3 text-xs text-muted-foreground">Kategori belum tersedia.</p>
        )}
        {categoryId && (
          <button type="button" onClick={() => onCategoryChange('')} className="mt-3 text-xs font-semibold text-primary">
            Hapus filter kategori
          </button>
        )}
      </div>

      <div className="rounded-2xl border border-border bg-card p-4">
        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-primary">Tips berbagi</p>
        <p className="mt-2 text-[11px] leading-5 text-muted-foreground">Tulis judul yang spesifik, jelaskan konteks usaha, dan cantumkan kebutuhan atau keahlian secara jelas.</p>
      </div>
    </aside>
  )
}

export function DiscoverHeader({ query, onQueryChange }: { query: string; onQueryChange: (value: string) => void }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-serif text-[30px] font-bold tracking-[-0.04em] sm:text-[34px]">Temukan</h1>
        <p className="mt-1.5 max-w-2xl text-[13px] leading-6 text-muted-foreground">Telusuri feed informasi, promosi, kebutuhan, layanan, dan direktori freelancer.</p>
      </div>
      <div className="flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-2 sm:w-80">
        <Search className="size-4 shrink-0 text-muted-foreground" />
        <input
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Cari postingan, nama, atau layanan..."
          className="min-w-0 flex-1 bg-transparent text-[11px] outline-none"
        />
      </div>
    </div>
  )
}

function formatDate(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' }).format(date)
}
