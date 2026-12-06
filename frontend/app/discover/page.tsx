'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { Bell, Home, Menu, RefreshCw, Search, Settings, Store, UserRound } from 'lucide-react'
import { AuthSidebar } from '@/components/auth-sidebar'
import { DiscoverHeader, MarketplaceFeed, MarketplaceSidebar } from '@/components/marketplace-feed'
import { ProfessionalDirectory } from '@/components/professional-directory'
import { profilePathForUser, userInitials } from '@/lib/auth'
import { getServiceCategories, profileErrorMessage, type ServiceCategoryOption } from '@/lib/profile-api'
import { useAuthUser } from '@/lib/use-auth-user'

export default function DiscoverPage() {
  const user = useAuthUser()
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

  const profileHref = user ? profilePathForUser(user) : '/settings'
  const mobileNavigation = user?.role === 'freelancer'
    ? [
        { icon: Search, label: 'Temukan', href: '/discover', active: true },
        { icon: UserRound, label: 'Profil', href: profileHref, active: false },
      ]
    : [
        { icon: Home, label: 'Beranda', href: '/app', active: false },
        { icon: Search, label: 'Temukan', href: '/discover', active: true },
        { icon: UserRound, label: 'Profil', href: profileHref, active: false },
      ]

  return (
    <main className="min-h-screen bg-background">
      <div className="flex min-h-screen w-full">
        <AuthSidebar />
        <aside className="hidden w-64 shrink-0 flex-col border-r border-border/70 bg-card px-5 py-6 lg:hidden">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Store className="size-[18px]" />
            </span>
            <span className="font-serif text-lg font-semibold">UMKM Growth</span>
          </Link>
          <nav className="mt-12 flex flex-col gap-1">
            {mobileNavigation.map(({ icon: Icon, label, href, active }) => (
              <Link key={label} href={href} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm ${active ? 'bg-secondary font-medium text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`}>
                <Icon className="size-4" />
                {label}
              </Link>
            ))}
          </nav>
          <div className="mt-auto flex flex-col gap-1 border-t border-border pt-5">
            <Link href="#" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted-foreground">
              <Bell className="size-4" />
              Notifikasi
            </Link>
            <Link href="/settings" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted-foreground">
              <Settings className="size-4" />
              Pengaturan
            </Link>
          </div>
        </aside>
        <section className="min-w-0 flex-1">
          <header className="flex items-center justify-between border-b border-border/70 bg-card px-5 py-4 sm:px-8">
            <div className="flex items-center gap-3">
              <Menu className="size-5 text-muted-foreground lg:hidden" />
              <span className="font-serif text-lg font-semibold lg:hidden">UMKM Growth</span>
              <span className="hidden text-xs text-muted-foreground lg:block">Feed peluang UMKM dan profesional</span>
            </div>
            <div className="flex items-center gap-2">
              <Bell className="size-4 text-muted-foreground" />
              <span className="flex size-8 items-center justify-center rounded-full bg-accent text-xs font-semibold text-accent-foreground">
                {user ? userInitials(user.name) : '...'}
              </span>
            </div>
          </header>
          <div className="mx-auto max-w-6xl p-5 sm:p-8 lg:p-12">
            <DiscoverHeader query={query} onQueryChange={setQuery} />
            <div className="mt-6 flex gap-2" aria-label="Pilih jenis hasil">
              <button type="button" aria-pressed={activeView === 'feed'} onClick={() => setActiveView('feed')} className={`rounded-full px-4 py-2 text-sm font-semibold ${activeView === 'feed' ? 'bg-primary text-primary-foreground' : 'bg-card text-muted-foreground ring-1 ring-border'}`}>Feed</button>
              <button type="button" aria-pressed={activeView === 'professionals'} onClick={() => setActiveView('professionals')} className={`rounded-full px-4 py-2 text-sm font-semibold ${activeView === 'professionals' ? 'bg-primary text-primary-foreground' : 'bg-card text-muted-foreground ring-1 ring-border'}`}>Freelancer</button>
            </div>

            {categoriesError ? (
              <div role="alert" className="mt-5 flex flex-col gap-2 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-xs text-destructive sm:flex-row sm:items-center sm:justify-between">
                <span>Kategori layanan belum dapat dimuat. Postingan Kebutuhan dan Layanan mungkin belum bisa dibuat.</span>
                <button type="button" onClick={retryCategories} className="inline-flex items-center gap-1 font-semibold underline">
                  <RefreshCw className="size-3" /> Coba lagi
                </button>
              </div>
            ) : null}
            {!categoriesLoading && !categoriesError && categories.length === 0 ? (
              <div role="status" className="mt-5 rounded-xl border border-border bg-card px-4 py-3 text-xs text-muted-foreground">
                Belum ada kategori layanan aktif. Postingan Kebutuhan dan Layanan belum dapat dibuat.
              </div>
            ) : null}

            {activeView === 'professionals' ? (
              <div className="mt-8">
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
              <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_290px]">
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
          </div>
        </section>
      </div>
    </main>
  )
}
