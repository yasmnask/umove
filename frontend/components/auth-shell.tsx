import Link from 'next/link'
import type { ReactNode } from 'react'
import { CheckCircle2 } from 'lucide-react'

const benefits = [
  'Assessment 7 dimensi usaha terstruktur',
  'Rekomendasi tindakan & jasa rule-based',
  'Pengajuan & pelacakan status kolaborasi',
]

export function AuthShell({ active, children }: { active: 'login' | 'register'; children: ReactNode }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--app-page)] px-4 py-6 text-foreground sm:px-6">
      <div className="w-full max-w-[1120px] rounded-[1.5rem] bg-[#e5edf6]/90 p-3 shadow-[0_30px_80px_-52px_rgba(46,93,150,0.45)] sm:rounded-[1.75rem] sm:p-5 lg:p-6">
        <div className="grid gap-5 lg:grid-cols-[0.84fr_1.16fr] lg:items-center lg:gap-7">
          <section className="px-2 py-3 sm:px-4 lg:px-5">
            <Link href="/" className="flex items-center gap-2.5" aria-label="U-MOVE">
              <span className="flex size-9 items-center justify-center rounded-full border border-border bg-card font-serif text-sm font-semibold">
                U
              </span>
              <span className="font-serif text-[20px] font-semibold tracking-[-0.02em]">U-MOVE</span>
            </Link>

            <h1 className="mt-7 max-w-md font-serif text-[28px] font-bold leading-[1.14] tracking-[-0.04em] sm:text-[34px]">
              Satu Platform untuk Pertumbuhan UMKM & Talenta Profesional
            </h1>
            <p className="mt-4 max-w-md text-[13px] leading-6 text-muted-foreground">
              Masuk untuk melanjutkan pemetaan usaha Anda atau mendaftar sebagai pelaku UMKM maupun penyedia layanan profesional (Freelancer).
            </p>

            <div className="mt-6 rounded-[1rem] bg-secondary/80 px-4 py-4">
              <ul className="flex flex-col gap-3">
                {benefits.map((item) => (
                  <li key={item} className="flex items-center gap-2.5 text-[13px] text-secondary-foreground">
                    <CheckCircle2 className="size-4 shrink-0 text-primary" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className="rounded-[1.25rem] bg-card p-3.5 shadow-[0_22px_55px_-40px_rgba(46,93,150,0.45)] sm:p-5">
            <div className="grid grid-cols-2 gap-1 rounded-full bg-muted p-1">
              <Link
                href="/login"
                className={`rounded-full px-4 py-2 text-center text-[13px] font-semibold transition ${
                  active === 'login' ? 'bg-foreground text-background shadow-sm' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Masuk
              </Link>
              <Link
                href="/register"
                className={`rounded-full px-4 py-2 text-center text-[13px] font-semibold transition ${
                  active === 'register' ? 'bg-foreground text-background shadow-sm' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Daftar Akun
              </Link>
            </div>

            <div className="px-1 pb-2 pt-5 sm:px-4 sm:pb-3">{children}</div>
          </section>
        </div>
      </div>
    </main>
  )
}
