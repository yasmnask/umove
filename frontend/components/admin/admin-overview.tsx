'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { ArrowRight, ClipboardCheck, FileSliders, Layers3, Loader2, UsersRound, type LucideIcon } from 'lucide-react'
import { adminErrorMessage, getAdminOverview, type AdminOverviewData } from '@/lib/admin-api'
import { buttonPrimaryClassName } from '@/components/admin/admin-primitives'

const sections = [
  { title: 'Akun pengguna', href: '/admin/users', icon: UsersRound, description: 'Kelola akun UMKM dan Freelancer yang terdaftar.' },
  { title: 'Dimensi & indikator', href: '/admin/assessment', icon: ClipboardCheck, description: 'Tinjau struktur assessment baseline dan status validasinya.' },
  { title: 'Aturan rekomendasi', href: '/admin/recommendations', icon: FileSliders, description: 'Aturan masih menunggu validasi pemilik proyek.' },
  { title: 'Kategori layanan', href: '/admin/categories', icon: Layers3, description: 'Kelola kategori layanan yang tersedia di platform.' },
]

function Metric({ label, value, note, icon: Icon }: { label: string; value: string | number; note: string; icon: LucideIcon }) {
  return <article className="rounded-2xl border border-border bg-card p-4 shadow-[0_12px_32px_-34px_rgba(46,93,150,0.45)] sm:p-5"><div className="flex items-center justify-between gap-3"><p className="text-[11px] font-medium text-muted-foreground">{label}</p><Icon className="size-4 text-primary" aria-hidden="true" /></div><p className="mt-3 font-serif text-[26px] font-bold leading-none tracking-tight">{value}</p><p className="mt-1.5 text-[10px] leading-4 text-muted-foreground">{note}</p></article>
}

export function AdminOverview() {
  const [data, setData] = useState<AdminOverviewData | null>(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    setError('')

    getAdminOverview()
      .then((result) => { if (active) setData(result) })
      .catch((caught) => { if (active) setError(adminErrorMessage(caught)) })

    return () => { active = false }
  }, [attempt])

  if (!data) {
    return <div className="rounded-2xl border border-border bg-card p-6 text-sm text-muted-foreground">
      {error ? <div className="flex flex-col items-start gap-3"><p role="alert">{error}</p><button type="button" onClick={() => setAttempt((value) => value + 1)} className={buttonPrimaryClassName}>Coba lagi</button></div> : <span role="status" className="inline-flex items-center gap-2"><Loader2 className="size-4 animate-spin" />Memuat ringkasan…</span>}
    </div>
  }

  return <div>
    <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
      <div><p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-primary">Ruang pengelolaan</p><h1 className="mt-1.5 font-serif text-[30px] font-bold tracking-[-0.04em] sm:text-[34px]">Ringkasan Admin</h1><p className="mt-1.5 max-w-xl text-[13px] leading-6 text-muted-foreground">Pantau data utama platform U-MOVE yang tersimpan di server.</p></div>
      <span className="w-fit rounded-full border border-border bg-card px-3 py-1.5 text-[10px] font-medium text-muted-foreground">{data.users.total} akun terdaftar</span>
    </div>

    <section className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Ringkasan data platform">
      <Metric label="Akun pengguna" value={data.users.total} note={`${data.users.umkm} UMKM · ${data.users.freelancer} Freelancer · ${data.users.admin} Admin`} icon={UsersRound} />
      <Metric label="Indikator perlu validasi" value={data.indicators.needs_validation} note={`${data.indicators.validated} tervalidasi dari ${data.indicators.total} indikator.`} icon={ClipboardCheck} />
      <Metric label="Aturan aktif tervalidasi" value={data.rules.validated_enabled} note={`${data.rules.total} aturan tersimpan di server.`} icon={FileSliders} />
      <Metric label="Kategori layanan aktif" value={data.categories.active} note={`${data.categories.total} kategori tersimpan di server.`} icon={Layers3} />
    </section>

    <section className="mt-7">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end"><div><p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-primary">Kelola struktur</p><h2 className="mt-1.5 font-serif text-[20px] font-semibold">Area pengelolaan</h2></div><p className="text-[10px] text-muted-foreground">Semua perubahan disimpan melalui API.</p></div>
      <div className="mt-3 grid gap-3 md:grid-cols-2">{sections.map(({ title, href, icon: Icon, description }) => <Link key={href} href={href} className="group flex items-start justify-between gap-4 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-primary/30 hover:bg-secondary/30 sm:p-5"><div className="flex gap-3"><span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary"><Icon className="size-4" /></span><span><span className="block text-[13px] font-semibold">{title}</span><span className="mt-1 block text-[11px] leading-5 text-muted-foreground">{description}</span></span></div><ArrowRight className="mt-1 size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1" /></Link>)}</div>
    </section>

    <section className="mt-6 rounded-2xl border border-border bg-card p-4 sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">Catatan validasi</p><h2 className="mt-1.5 font-serif text-[18px] font-semibold">Skor dan rekomendasi belum diaktifkan</h2><p className="mt-1.5 max-w-2xl text-[12px] leading-5 text-muted-foreground">{data.indicators.needs_validation} indikator masih menunggu validasi, dan {data.dimensions.without_indicators} dimensi belum memiliki indikator. Formula skor serta aturan rekomendasi belum disetujui.</p></div><Link href="/admin/recommendations" className="inline-flex w-fit items-center gap-2 rounded-full bg-foreground px-4 py-2 text-[11px] font-semibold text-background">Tinjau aturan <ArrowRight className="size-3.5" /></Link></div>
    </section>
  </div>
}
