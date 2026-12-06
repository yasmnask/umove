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
    <main className="flex min-h-screen items-center justify-center bg-[var(--app-page)] px-4 py-8 text-foreground sm:px-6">
      <div className="w-full max-w-[1180px] rounded-[1.75rem] bg-[#dfe8f4]/85 p-4 shadow-[0_30px_80px_-50px_rgba(29,58,95,0.55)] sm:rounded-[2rem] sm:p-6 lg:p-8">
        <div className="grid gap-6 lg:grid-cols-[0.86fr_1.14fr] lg:items-center lg:gap-8">
          <section className="px-2 py-4 sm:px-5 lg:px-6">
            <Link href="/" className="flex items-center gap-3" aria-label="U-MOVE">
              <span className="flex size-10 items-center justify-center rounded-full border border-border bg-background font-serif text-base font-semibold">
                U
              </span>
              <span className="font-serif text-[22px] font-semibold tracking-[-0.02em]">U-MOVE</span>
            </Link>

            <h1 className="mt-10 max-w-md font-serif text-[34px] font-bold leading-[1.12] tracking-[-0.045em] sm:text-[42px]">
              Satu Platform untuk Pertumbuhan UMKM & Talenta Profesional
            </h1>
            <p className="mt-5 max-w-md text-sm leading-6 text-muted-foreground sm:text-base">
              Masuk untuk melanjutkan pemetaan usaha Anda atau mendaftar sebagai pelaku UMKM maupun penyedia layanan profesional (Freelancer).
            </p>

            <div className="mt-8 rounded-[1.25rem] bg-secondary/85 px-5 py-5">
              <ul className="flex flex-col gap-3.5">
                {benefits.map((item) => (
                  <li key={item} className="flex items-center gap-3 text-sm text-secondary-foreground">
                    <CheckCircle2 className="size-[18px] shrink-0 text-[#65c84e]" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className="rounded-[1.5rem] bg-card p-4 shadow-[0_22px_55px_-38px_rgba(29,58,95,0.55)] sm:p-6">
            <div className="grid grid-cols-2 gap-1 rounded-full bg-muted p-1.5">
              <Link
                href="/login"
                className={`rounded-full px-5 py-2.5 text-center text-sm font-semibold transition ${
                  active === 'login' ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Masuk
              </Link>
              <Link
                href="/register"
                className={`rounded-full px-5 py-2.5 text-center text-sm font-semibold transition ${
                  active === 'register' ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Daftar Akun
              </Link>
            </div>

            <div className="px-1 pb-2 pt-7 sm:px-5 sm:pb-4">{children}</div>
          </section>
        </div>
      </div>
    </main>
  )
}
