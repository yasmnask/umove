import Link from 'next/link'
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  ClipboardList,
  Handshake,
  Lightbulb,
  Play,
} from 'lucide-react'

const snapshotRows = [
  { label: 'Digitalisasi', detail: '6 indikator', tone: 'active' },
  { label: 'Branding', detail: '4 indikator', tone: 'soft' },
  { label: 'Pemasaran', detail: '5 indikator', tone: 'soft' },
  { label: 'Keuangan', detail: 'Belum dinilai', tone: 'pending' },
]

const features = [
  {
    icon: ClipboardList,
    title: 'Isi Assessment 7 Dimensi',
    text: 'Evaluasi aspek produk, branding, pemasaran, keuangan, operasional, digitalisasi, serta legalitas usaha Anda secara terstruktur.',
  },
  {
    icon: Lightbulb,
    title: 'Terima Rekomendasi Aturan',
    text: 'Sistem rule-based memetakan prioritas perbaikan beserta langkah tindakan mandiri dan kategori jasa profesional yang relevan.',
  },
  {
    icon: Handshake,
    title: 'Temukan & Kolaborasi',
    text: 'Jelajahi feed Temukan, ajukan kolaborasi kepada freelancer yang sesuai, dan lanjutkan ke Workspace setelah disepakati.',
  },
]

function Logo() {
  return (
    <Link href="/" className="flex items-center gap-3" aria-label="U-MOVE">
      <span className="flex size-10 items-center justify-center rounded-full border border-border bg-background font-serif text-base font-semibold text-foreground">
        U
      </span>
      <span className="font-serif text-[22px] font-semibold tracking-[-0.02em]">U-MOVE</span>
    </Link>
  )
}

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-[var(--app-page)] p-0 text-foreground sm:p-5 lg:p-7">
      <div className="mx-auto max-w-[1320px] bg-[var(--app-canvas)] p-5 sm:rounded-[2rem] sm:border sm:border-white/70 sm:p-7 sm:shadow-[0_28px_80px_-46px_rgba(29,58,95,0.45)] lg:p-9">
        <header className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
          <Logo />

          <nav className="flex w-full items-center gap-2 overflow-x-auto xl:w-auto" aria-label="Navigasi beranda">
            <Link href="/" className="shrink-0 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground">
              Beranda
            </Link>
            <a href="#dimensi" className="shrink-0 rounded-full bg-secondary/70 px-5 py-2.5 text-sm font-semibold text-secondary-foreground hover:bg-secondary">
              7 Dimensi
            </a>
            <Link href="/discover" className="shrink-0 rounded-full bg-secondary/70 px-5 py-2.5 text-sm font-semibold text-secondary-foreground hover:bg-secondary">
              Temukan Freelancer
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <Link href="/login" className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-foreground shadow-sm">
              Masuk
            </Link>
            <Link href="/register" className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm">
              Daftar Gratis
            </Link>
          </div>
        </header>

        <section className="mt-10 grid gap-10 lg:mt-16 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-accent px-4 py-2 text-xs font-semibold text-accent-foreground">
              <BadgeCheck className="size-4" />
              Sistem Rekomendasi Rule-Based untuk UMKM
            </span>
            <h1 className="mt-6 max-w-[760px] font-serif text-[42px] font-bold leading-[1.04] tracking-[-0.055em] sm:text-6xl lg:text-[70px]">
              Pahami Prioritas Usaha Anda
              <span className="block">Sebelum Memilih Jasa Profesional</span>
            </h1>
            <p className="mt-6 max-w-[660px] text-base leading-7 text-muted-foreground sm:text-lg">
              U-MOVE membantu pelaku UMKM memetakan kondisi usaha pada tujuh dimensi utama, menghasilkan rekomendasi tindakan berbasis aturan, dan menghubungkan Anda dengan freelancer yang tepat.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/business/assessment" className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground shadow-sm">
                <Play className="size-4 fill-current" />
                Mulai Analisis Usaha
              </Link>
              <a href="#snapshot" className="inline-flex items-center justify-center rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-foreground shadow-sm">
                Lihat Demo Dashboard
              </a>
            </div>
          </div>

          <div id="snapshot" className="rounded-[1.75rem] border border-white/70 bg-card p-5 shadow-[0_22px_60px_-38px_rgba(29,58,95,0.55)] sm:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h2 className="font-serif text-2xl font-semibold tracking-[-0.03em]">Ringkasan Snapshot</h2>
                <p className="mt-1 text-xs text-muted-foreground">Contoh tampilan — 7 Dimensi Usaha</p>
              </div>
              <span className="w-fit rounded-full bg-accent px-3 py-1.5 text-[11px] font-semibold text-accent-foreground">
                Snapshot Tersimpan
              </span>
            </div>

            <div className="mt-7 flex flex-col gap-2.5">
              {snapshotRows.map((row) => (
                <div key={row.label} className="flex items-center justify-between gap-3 rounded-xl bg-muted px-4 py-3.5">
                  <span className="text-sm font-medium">{row.label}</span>
                  <span
                    className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                      row.tone === 'active'
                        ? 'bg-accent text-accent-foreground'
                        : row.tone === 'pending'
                          ? 'bg-[#fbf0d4] text-[#7a5b17]'
                          : 'bg-secondary text-secondary-foreground'
                    }`}
                  >
                    {row.detail}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-4 flex items-center justify-between gap-4 rounded-xl bg-muted px-4 py-4">
              <div>
                <p className="text-sm font-semibold">Rekomendasi Kategori Layanan</p>
                <p className="mt-1 text-[11px] text-muted-foreground">Menunggu aturan IF–THEN tervalidasi</p>
              </div>
              <ArrowRight className="size-5 shrink-0 text-primary" />
            </div>
          </div>
        </section>

        <section id="dimensi" className="mt-10 grid gap-4 md:grid-cols-3 lg:mt-14">
          {features.map(({ icon: Icon, title, text }, index) => (
            <article key={title} className="rounded-[1.5rem] border border-white/70 bg-card p-6 shadow-[0_16px_44px_-34px_rgba(29,58,95,0.45)] sm:p-7">
              <span className={`flex size-11 items-center justify-center rounded-full ${index === 1 ? 'bg-accent text-accent-foreground' : index === 2 ? 'bg-primary text-primary-foreground' : 'bg-secondary text-primary'}`}>
                <Icon className="size-5" />
              </span>
              <h2 className="mt-6 font-serif text-xl font-semibold tracking-[-0.025em]">{title}</h2>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">{text}</p>
            </article>
          ))}
        </section>

        <section id="kolaborasi" className="mt-10 rounded-[1.5rem] bg-secondary px-6 py-7 sm:px-8 sm:py-8 lg:mt-12">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="font-serif text-2xl font-semibold tracking-[-0.03em]">Bergabung sebagai UMKM atau Freelancer Profesional</h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
                Mitra evaluasi bersama Komunitas UMKM Tuben Mbois. Mulai pemetaan usaha atau tawarkan keahlian profesional Anda sekarang.
              </p>
            </div>
            <Link href="/register" className="inline-flex w-fit shrink-0 items-center justify-center rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-foreground">
              Daftar Sekarang
            </Link>
          </div>
        </section>

        <footer className="mt-10 flex flex-col gap-3 border-t border-border/60 pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="size-4 text-primary" />
            <span>U-MOVE · Rule-based assessment untuk UMKM</span>
          </div>
          <p>© 2026 U-MOVE · Tuben Mbois</p>
        </footer>
      </div>
    </main>
  )
}
