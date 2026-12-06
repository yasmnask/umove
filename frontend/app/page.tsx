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
    <main className="min-h-screen bg-[var(--app-page)] p-0 text-foreground sm:p-4 lg:p-6">
      <div className="mx-auto max-w-[1600px] bg-[var(--app-canvas)] p-5 sm:rounded-[1.5rem] sm:border sm:border-white/70 sm:p-6 sm:shadow-[0_28px_80px_-48px_rgba(46,93,150,0.45)] lg:p-8">
        <header className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <Logo />

          <nav className="flex w-full items-center gap-2 overflow-x-auto xl:w-auto" aria-label="Navigasi beranda">
            <Link href="/" className="shrink-0 rounded-full bg-foreground px-4 py-2 text-[13px] font-semibold text-background">
              Beranda
            </Link>
            <a href="#dimensi" className="shrink-0 rounded-full bg-secondary/60 px-4 py-2 text-[13px] font-semibold text-secondary-foreground hover:bg-secondary">
              7 Dimensi
            </a>
            <Link href="/discover" className="shrink-0 rounded-full bg-secondary/60 px-4 py-2 text-[13px] font-semibold text-secondary-foreground hover:bg-secondary">
              Temukan Freelancer
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <Link href="/login" className="rounded-full bg-card px-4 py-2 text-[13px] font-semibold text-foreground shadow-sm ring-1 ring-border/60">
              Masuk
            </Link>
            <Link href="/register" className="rounded-full bg-foreground px-4 py-2 text-[13px] font-semibold text-background shadow-sm">
              Daftar Gratis
            </Link>
          </div>
        </header>

        <section className="mt-9 grid gap-8 lg:mt-12 lg:grid-cols-[1.08fr_0.92fr] lg:items-start">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-secondary px-3.5 py-1.5 text-[11px] font-semibold text-secondary-foreground">
              <BadgeCheck className="size-4" />
              Sistem Rekomendasi Rule-Based untuk UMKM
            </span>
            <h1 className="mt-5 max-w-[680px] font-serif text-[34px] font-bold leading-[1.08] tracking-[-0.05em] sm:text-[44px] lg:text-[52px]">
              Pahami Prioritas Usaha Anda
              <span className="block">Sebelum Memilih Jasa Profesional</span>
            </h1>
            <p className="mt-5 max-w-[600px] text-[14px] leading-6 text-muted-foreground sm:text-[15px] sm:leading-7">
              U-MOVE membantu pelaku UMKM memetakan kondisi usaha pada tujuh dimensi utama, menghasilkan rekomendasi tindakan berbasis aturan, dan menghubungkan Anda dengan freelancer yang tepat.
            </p>
            <div className="mt-7 flex flex-col gap-2.5 sm:flex-row">
              <Link href="/business/assessment" className="inline-flex items-center justify-center gap-2 rounded-full bg-foreground px-5 py-3 text-[13px] font-semibold text-background shadow-sm">
                <Play className="size-4 fill-current" />
                Mulai Analisis Usaha
              </Link>
              <a href="#snapshot" className="inline-flex items-center justify-center rounded-full bg-card px-5 py-3 text-[13px] font-semibold text-foreground shadow-sm ring-1 ring-border/60">
                Lihat Demo Dashboard
              </a>
            </div>
          </div>

          <div id="snapshot" className="rounded-[1.25rem] border border-border/70 bg-card p-5 shadow-[0_22px_60px_-42px_rgba(46,93,150,0.5)] sm:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h2 className="font-serif text-[20px] font-semibold tracking-[-0.025em]">Ringkasan Snapshot</h2>
                <p className="mt-1 text-[11px] text-muted-foreground">Contoh tampilan — 7 Dimensi Usaha</p>
              </div>
              <span className="w-fit rounded-full bg-secondary px-3 py-1.5 text-[10px] font-semibold text-secondary-foreground">
                Snapshot Tersimpan
              </span>
            </div>

            <div className="mt-5 flex flex-col gap-2">
              {snapshotRows.map((row) => (
                <div key={row.label} className="flex items-center justify-between gap-3 rounded-xl bg-muted/70 px-4 py-3">
                  <span className="text-[12px] font-medium">{row.label}</span>
                  <span
                    className={`rounded-full px-3 py-1 text-[10px] font-semibold ${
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

            <div className="mt-3 flex items-center justify-between gap-4 rounded-xl bg-muted/70 px-4 py-3.5">
              <div>
                <p className="text-[12px] font-semibold">Rekomendasi Kategori Layanan</p>
                <p className="mt-1 text-[10px] text-muted-foreground">Menunggu aturan IF–THEN tervalidasi</p>
              </div>
              <ArrowRight className="size-5 shrink-0 text-primary" />
            </div>
          </div>
        </section>

        <section id="dimensi" className="mt-9 grid gap-4 md:grid-cols-3 lg:mt-12">
          {features.map(({ icon: Icon, title, text }, index) => (
            <article key={title} className="rounded-[1.15rem] border border-border/70 bg-card p-5 shadow-[0_16px_44px_-38px_rgba(46,93,150,0.4)] sm:p-6">
              <span className={`flex size-9 items-center justify-center rounded-full ${index === 1 ? 'bg-accent text-accent-foreground' : index === 2 ? 'bg-foreground text-background' : 'bg-secondary text-primary'}`}>
                <Icon className="size-4" />
              </span>
              <h2 className="mt-4 font-serif text-[17px] font-semibold tracking-[-0.02em]">{title}</h2>
              <p className="mt-2 text-[12px] leading-5 text-muted-foreground">{text}</p>
            </article>
          ))}
        </section>

        <section id="kolaborasi" className="mt-9 rounded-[1.15rem] bg-secondary/75 px-5 py-6 sm:px-7 sm:py-7 lg:mt-10">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="font-serif text-[20px] font-semibold tracking-[-0.025em]">Bergabung sebagai UMKM atau Freelancer Profesional</h2>
              <p className="mt-2 max-w-2xl text-[12px] leading-5 text-muted-foreground">
                Mitra evaluasi bersama Komunitas UMKM Tuban Mbois. Mulai pemetaan usaha atau tawarkan keahlian profesional Anda sekarang.
              </p>
            </div>
            <Link href="/register" className="inline-flex w-fit shrink-0 items-center justify-center rounded-full bg-foreground px-5 py-2.5 text-[12px] font-semibold text-background">
              Daftar Sekarang
            </Link>
          </div>
        </section>

        <footer className="mt-9 flex flex-col gap-3 border-t border-border/60 pt-5 text-[10px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="size-4 text-primary" />
            <span>U-MOVE · Rule-based assessment untuk UMKM</span>
          </div>
          <p>© 2026 U-MOVE · Tuban Mbois</p>
        </footer>
      </div>
    </main>
  )
}
