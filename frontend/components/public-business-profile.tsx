'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { ArrowLeft, Check, Loader2, MapPin, Store } from 'lucide-react'
import { businesses, posts } from '@/lib/marketplace'
import { getPublicBusinessProfile, profileErrorMessage, type BusinessProfile } from '@/lib/profile-api'

export function PublicBusinessProfile({ businessId }: { businessId: string }) {
  const [profile, setProfile] = useState<BusinessProfile | null>(null)
  const [loading, setLoading] = useState(/^\d+$/.test(businessId))
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!/^\d+$/.test(businessId)) {
      setLoading(false)
      return
    }

    let active = true
    setLoading(true)
    setError('')

    getPublicBusinessProfile(businessId)
      .then((result) => { if (active) setProfile(result.profile) })
      .catch((caught) => { if (active) setError(profileErrorMessage(caught)) })
      .finally(() => { if (active) setLoading(false) })

    return () => { active = false }
  }, [businessId, attempt])

  const demoBusiness = businesses.find((item) => item.id === businessId) ?? null

  return (
    <main className="min-h-screen bg-muted/35">
      <div className="mx-auto max-w-5xl p-5 sm:p-8 lg:p-12">
        <Link href="/discover" className="inline-flex items-center gap-2 text-xs font-semibold text-muted-foreground hover:text-primary"><ArrowLeft className="size-3.5" />Kembali ke Temukan</Link>

        {loading ? (
          <div className="mt-8 rounded-2xl border border-border bg-background p-8" role="status"><span className="inline-flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="size-4 animate-spin" />Memuat profil usaha...</span></div>
        ) : error ? (
          <section className="mt-8 rounded-2xl border border-border bg-background p-8">
            <h1 className="font-serif text-3xl font-semibold">Profil usaha belum dapat dimuat</h1>
            <p role="alert" className="mt-3 text-sm leading-6 text-muted-foreground">{error}</p>
            <button type="button" onClick={() => setAttempt((value) => value + 1)} className="mt-6 rounded-xl border border-border px-4 py-2.5 text-sm font-semibold">Coba lagi</button>
          </section>
        ) : profile ? (
          <ApiBusinessView profile={profile} />
        ) : demoBusiness ? (
          <DemoBusinessView business={demoBusiness} />
        ) : (
          <section className="mt-8 rounded-2xl border border-border bg-background p-8">
            <h1 className="font-serif text-3xl font-semibold">Profil usaha tidak ditemukan</h1>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">Profil ini tidak tersedia atau sudah tidak aktif.</p>
          </section>
        )}
      </div>
    </main>
  )
}

function ApiBusinessView({ profile }: { profile: BusinessProfile }) {
  return (
    <>
      <section className="mt-8 rounded-2xl border border-border bg-background p-6 sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          <span className="flex size-20 items-center justify-center rounded-2xl bg-accent text-xl font-semibold text-accent-foreground">{initials(profile.business_name)}</span>
          <div className="min-w-0 flex-1">
            <h1 className="font-serif text-3xl font-semibold">{profile.business_name}</h1>
            <p className="mt-1 text-sm text-muted-foreground">{profile.category || 'Kategori usaha belum diisi'}{profile.owner_name ? ` · ${profile.owner_name}` : ''}</p>
            <p className="mt-3 flex items-center gap-1 text-xs text-muted-foreground"><MapPin className="size-3.5" />{profile.location || 'Lokasi belum diisi'}</p>
            <p className="mt-4 max-w-2xl text-sm leading-6 text-muted-foreground">{profile.description || 'Deskripsi usaha belum ditambahkan.'}</p>
          </div>
        </div>
        <div className="mt-7 flex flex-wrap gap-8 border-t border-border pt-5">
          <Stat label="Produk" value={profile.product_count ?? profile.products.length} />
          <Stat label="Tahun berdiri" value={profile.established_year ?? 'Belum diisi'} />
          <Stat label="Karyawan" value={profile.employee_count ?? 'Belum diisi'} />
        </div>
      </section>

      <div className="mt-8 grid gap-5 md:grid-cols-2">
        <InfoCard title="Produk utama">
          {profile.products.length > 0 ? <div className="flex flex-col gap-3">{profile.products.map((product) => <div key={product.name} className="flex items-center justify-between rounded-xl bg-muted p-4"><div><p className="text-sm font-semibold">{product.name}</p>{product.category && <p className="mt-1 text-xs text-muted-foreground">{product.category}</p>}</div>{product.price && <p className="text-sm font-semibold text-primary">{product.price}</p>}</div>)}</div> : <Empty>Belum ada produk yang dicantumkan.</Empty>}
        </InfoCard>

        <InfoCard title="Kehadiran digital">
          {profile.digital_channels.length > 0 ? <div className="flex flex-col gap-3">{profile.digital_channels.map((channel) => <div key={channel.name} className="flex items-center justify-between rounded-xl bg-muted p-3"><span className="text-sm">{channel.name}</span><span className="text-xs font-semibold text-primary">{channel.status || 'Belum diisi'}</span></div>)}</div> : <Empty>Belum ada kanal digital.</Empty>}
        </InfoCard>

        <InfoCard title="Legalitas & sertifikasi">
          {profile.legalities.length > 0 ? <div className="flex flex-col gap-3">{profile.legalities.map((item) => <div key={item.name} className="flex items-center justify-between rounded-xl bg-muted p-3"><span className="text-sm">{item.name}</span><span className="text-xs font-semibold text-primary">{item.status || 'Belum diisi'}</span></div>)}</div> : <Empty>Belum ada informasi legalitas.</Empty>}
        </InfoCard>

        <InfoCard title="Tujuan usaha">
          {profile.goals.length > 0 ? <div className="flex flex-wrap gap-2">{profile.goals.map((goal) => <span key={goal} className="rounded-full bg-accent px-3 py-1.5 text-xs font-medium text-accent-foreground">{goal}</span>)}</div> : <Empty>Belum ada tujuan usaha.</Empty>}
          {profile.target_statement && <p className="mt-4 whitespace-pre-line text-sm leading-6 text-muted-foreground">{profile.target_statement}</p>}
        </InfoCard>
      </div>
    </>
  )
}

function DemoBusinessView({ business }: { business: (typeof businesses)[number] }) {
  const needs = posts.filter((post) => post.author.id === business.id)

  return (
    <>
      <section className="mt-8 rounded-2xl border border-border bg-background p-6 sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          <span className="flex size-20 items-center justify-center rounded-2xl bg-accent text-xl font-semibold text-accent-foreground"><Store className="size-8" /></span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-serif text-3xl font-semibold">{business.name}</h1>
              {business.verified && <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-[10px] font-semibold text-primary"><Check className="size-3" />Terverifikasi</span>}
            </div>
            <p className="mt-1 text-sm text-muted-foreground">{business.title} · {business.handle}</p>
            <p className="mt-3 flex items-center gap-1 text-xs text-muted-foreground"><MapPin className="size-3.5" />{business.location}</p>
            <p className="mt-4 max-w-2xl text-sm leading-6 text-muted-foreground">Profil contoh dari direktori. Data usaha asli akan tampil setelah profil UMKM dibuat melalui API.</p>
          </div>
        </div>
      </section>

      <section className="mt-8">
        <div className="flex items-end justify-between">
          <div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Kebutuhan & postingan</p><h2 className="mt-2 font-serif text-3xl font-semibold">Aktivitas {business.name}</h2></div>
          <span className="text-xs text-muted-foreground">{needs.length} postingan</span>
        </div>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {needs.map((post) => <article key={post.id} className="rounded-2xl border border-border bg-background p-5"><p className="text-[10px] font-bold tracking-[0.12em] text-accent-foreground">{post.type === 'need' ? 'SEDANG MENCARI' : 'KONTEN'}</p><h3 className="mt-3 font-serif text-xl font-semibold">{post.title}</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">{post.body}</p></article>)}
        </div>
      </section>
    </>
  )
}

function InfoCard({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="rounded-2xl border border-border bg-background p-6"><h2 className="font-serif text-xl font-semibold">{title}</h2><div className="mt-5">{children}</div></section>
}

function Empty({ children }: { children: React.ReactNode }) {
  return <p className="text-sm text-muted-foreground">{children}</p>
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return <div><p className="font-serif text-xl font-semibold">{value}</p><p className="text-xs text-muted-foreground">{label}</p></div>
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  return parts.slice(0, 2).map((part) => part[0]?.toUpperCase() ?? '').join('')
}
