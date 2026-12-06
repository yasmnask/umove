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
    <main className="mx-auto w-full max-w-[1320px] px-4 py-6 sm:px-6 lg:px-8">
      <Link href="/discover" className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-muted-foreground hover:text-foreground"><ArrowLeft className="size-3.5" />Kembali ke Temukan</Link>

      {loading ? (
        <div className="mt-5 rounded-2xl border border-border bg-card p-6" role="status"><span className="inline-flex items-center gap-2 text-[12px] text-muted-foreground"><Loader2 className="size-4 animate-spin" />Memuat profil usaha...</span></div>
      ) : error ? (
        <section className="mt-5 rounded-2xl border border-border bg-card p-6">
          <h1 className="font-serif text-[26px] font-semibold tracking-[-0.02em]">Profil usaha belum dapat dimuat</h1>
          <p role="alert" className="mt-2 text-[12px] leading-5 text-muted-foreground">{error}</p>
          <button type="button" onClick={() => setAttempt((value) => value + 1)} className="mt-4 rounded-full border border-border px-4 py-2 text-[11px] font-semibold">Coba lagi</button>
        </section>
      ) : profile ? (
        <ApiBusinessView profile={profile} />
      ) : demoBusiness ? (
        <DemoBusinessView business={demoBusiness} />
      ) : (
        <section className="mt-5 rounded-2xl border border-border bg-card p-6">
          <h1 className="font-serif text-[26px] font-semibold tracking-[-0.02em]">Profil usaha tidak ditemukan</h1>
          <p className="mt-2 text-[12px] leading-5 text-muted-foreground">Profil ini tidak tersedia atau sudah tidak aktif.</p>
        </section>
      )}
    </main>
  )
}

function ApiBusinessView({ profile }: { profile: BusinessProfile }) {
  return (
    <>
      <section className="mt-5 rounded-2xl border border-border bg-card p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <span className="flex size-16 items-center justify-center rounded-2xl bg-secondary text-lg font-semibold text-primary">{initials(profile.business_name)}</span>
          <div className="min-w-0 flex-1">
            <h1 className="font-serif text-[28px] font-semibold leading-tight tracking-[-0.02em]">{profile.business_name}</h1>
            <p className="mt-1 text-[12px] text-muted-foreground">{profile.category || 'Kategori usaha belum diisi'}{profile.owner_name ? ` · ${profile.owner_name}` : ''}</p>
            <p className="mt-2 flex items-center gap-1 text-[11px] text-muted-foreground"><MapPin className="size-3.5" />{profile.location || 'Lokasi belum diisi'}</p>
            <p className="mt-3 max-w-2xl text-[12px] leading-5 text-muted-foreground">{profile.description || 'Deskripsi usaha belum ditambahkan.'}</p>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap gap-7 border-t border-border pt-4">
          <Stat label="Produk" value={profile.product_count ?? profile.products.length} />
          <Stat label="Tahun berdiri" value={profile.established_year ?? 'Belum diisi'} />
          <Stat label="Karyawan" value={profile.employee_count ?? 'Belum diisi'} />
        </div>
      </section>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <InfoCard title="Produk utama">
          {profile.products.length > 0 ? <div className="flex flex-col gap-2">{profile.products.map((product) => <div key={product.name} className="flex items-center justify-between rounded-xl bg-muted/60 p-3"><div><p className="text-[12px] font-semibold">{product.name}</p>{product.category && <p className="mt-0.5 text-[11px] text-muted-foreground">{product.category}</p>}</div>{product.price && <p className="text-[12px] font-semibold text-foreground">{product.price}</p>}</div>)}</div> : <Empty>Belum ada produk yang dicantumkan.</Empty>}
        </InfoCard>

        <InfoCard title="Kehadiran digital">
          {profile.digital_channels.length > 0 ? <div className="flex flex-col gap-2">{profile.digital_channels.map((channel) => <div key={channel.name} className="flex items-center justify-between rounded-xl bg-muted/60 p-3"><span className="text-[12px]">{channel.name}</span><span className="text-[11px] font-semibold text-foreground">{channel.status || 'Belum diisi'}</span></div>)}</div> : <Empty>Belum ada kanal digital.</Empty>}
        </InfoCard>

        <InfoCard title="Legalitas & sertifikasi">
          {profile.legalities.length > 0 ? <div className="flex flex-col gap-2">{profile.legalities.map((item) => <div key={item.name} className="flex items-center justify-between rounded-xl bg-muted/60 p-3"><span className="text-[12px]">{item.name}</span><span className="text-[11px] font-semibold text-foreground">{item.status || 'Belum diisi'}</span></div>)}</div> : <Empty>Belum ada informasi legalitas.</Empty>}
        </InfoCard>

        <InfoCard title="Tujuan usaha">
          {profile.goals.length > 0 ? <div className="flex flex-wrap gap-1.5">{profile.goals.map((goal) => <span key={goal} className="rounded-full bg-secondary px-2.5 py-1 text-[11px] font-medium text-primary">{goal}</span>)}</div> : <Empty>Belum ada tujuan usaha.</Empty>}
          {profile.target_statement && <p className="mt-3 whitespace-pre-line text-[12px] leading-5 text-muted-foreground">{profile.target_statement}</p>}
        </InfoCard>
      </div>
    </>
  )
}

function DemoBusinessView({ business }: { business: (typeof businesses)[number] }) {
  const needs = posts.filter((post) => post.author.id === business.id)

  return (
    <>
      <section className="mt-5 rounded-2xl border border-border bg-card p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <span className="flex size-16 items-center justify-center rounded-2xl bg-secondary text-primary"><Store className="size-7" /></span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-serif text-[28px] font-semibold leading-tight tracking-[-0.02em]">{business.name}</h1>
              {business.verified && <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-[10px] font-semibold text-primary"><Check className="size-3" />Terverifikasi</span>}
            </div>
            <p className="mt-1 text-[12px] text-muted-foreground">{business.title} · {business.handle}</p>
            <p className="mt-2 flex items-center gap-1 text-[11px] text-muted-foreground"><MapPin className="size-3.5" />{business.location}</p>
            <p className="mt-3 max-w-2xl text-[12px] leading-5 text-muted-foreground">Profil contoh dari direktori. Data usaha asli akan tampil setelah profil UMKM dibuat melalui API.</p>
          </div>
        </div>
      </section>

      <section className="mt-5">
        <div className="flex items-end justify-between">
          <div><p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Kebutuhan & postingan</p><h2 className="mt-1.5 font-serif text-[24px] font-semibold tracking-[-0.02em]">Aktivitas {business.name}</h2></div>
          <span className="text-[11px] text-muted-foreground">{needs.length} postingan</span>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {needs.map((post) => <article key={post.id} className="rounded-2xl border border-border bg-card p-4"><p className="text-[10px] font-bold tracking-[0.12em] text-muted-foreground">{post.type === 'need' ? 'SEDANG MENCARI' : 'KONTEN'}</p><h3 className="mt-2 font-serif text-[18px] font-semibold">{post.title}</h3><p className="mt-1.5 text-[12px] leading-5 text-muted-foreground">{post.body}</p></article>)}
        </div>
      </section>
    </>
  )
}

function InfoCard({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="rounded-2xl border border-border bg-card p-4 sm:p-5"><h2 className="font-serif text-[18px] font-semibold">{title}</h2><div className="mt-4">{children}</div></section>
}

function Empty({ children }: { children: React.ReactNode }) {
  return <p className="text-[12px] text-muted-foreground">{children}</p>
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return <div><p className="font-serif text-[20px] font-semibold">{value}</p><p className="text-[11px] text-muted-foreground">{label}</p></div>
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  return parts.slice(0, 2).map((part) => part[0]?.toUpperCase() ?? '').join('')
}
