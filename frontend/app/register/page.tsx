'use client'

import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import { BriefcaseBusiness, Loader2, Lock, Mail, Store, UserRound } from 'lucide-react'
import { AuthShell } from '@/components/auth-shell'
import { ApiError, apiFetch, firstValidationError } from '@/lib/api'
import { safeNextPath, saveSession, type AuthUser } from '@/lib/auth'

type RegisterResponse = {
  message: string
  user: AuthUser
  token: string
}

type RegisterRole = 'umkm' | 'freelancer'

const inputClass =
  'w-full rounded-xl border border-input bg-muted/55 py-3 pl-11 pr-4 text-sm outline-none ring-primary/15 placeholder:text-muted-foreground focus:border-primary/40 focus:ring-4'

const roles = [
  { value: 'umkm' as const, title: 'Pelaku UMKM', subtitle: 'Analisis & cari jasa', icon: Store },
  { value: 'freelancer' as const, title: 'Freelancer', subtitle: 'Tawarkan layanan', icon: BriefcaseBusiness },
]

export default function RegisterPage() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<RegisterRole>('umkm')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      const data = await apiFetch<RegisterResponse>('/register', {
        method: 'POST',
        body: JSON.stringify({
          name,
          email,
          password,
          password_confirmation: password,
          role,
        }),
      })
      saveSession(data.token, data.user, true)
      const next = new URLSearchParams(window.location.search).get('next')
      router.push(safeNextPath(next, data.user.role))
    } catch (caught) {
      if (caught instanceof ApiError) {
        setError(firstValidationError(caught) ?? caught.message)
      } else {
        setError('Tidak dapat terhubung ke server. Pastikan backend berjalan.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell active="register">
      <div className="mx-auto w-full max-w-[560px]">
        <h2 className="font-serif text-[30px] font-bold tracking-[-0.04em] sm:text-[34px]">Buat Akun U-MOVE</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">Pilih peran Anda untuk menyesuaikan fitur dasbor.</p>

        <form onSubmit={submit} className="mt-6 flex flex-col gap-4">
          <fieldset>
            <legend className="sr-only">Pilih peran akun</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {roles.map(({ value, title, subtitle, icon: Icon }) => {
                const selected = role === value
                return (
                  <button
                    type="button"
                    key={value}
                    onClick={() => setRole(value)}
                    aria-pressed={selected}
                    className={`flex items-center gap-3 rounded-xl border px-4 py-3.5 text-left transition ${
                      selected ? 'border-primary bg-secondary/80 ring-2 ring-primary/15' : 'border-border bg-card hover:border-primary/30'
                    }`}
                  >
                    <span className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${selected ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
                      <Icon className="size-[18px]" />
                    </span>
                    <span>
                      <span className="block text-sm font-semibold">{title}</span>
                      <span className="mt-0.5 block text-[11px] text-muted-foreground">{subtitle}</span>
                    </span>
                  </button>
                )
              })}
            </div>
          </fieldset>

          <label className="flex flex-col gap-2 text-xs font-semibold text-foreground">
            Nama Lengkap
            <span className="relative block">
              <UserRound className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                required
                autoComplete="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Contoh: Sari Rahmawati"
                className={inputClass}
              />
            </span>
          </label>

          <label className="flex flex-col gap-2 text-xs font-semibold text-foreground">
            Email
            <span className="relative block">
              <Mail className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="nama@usahaanda.id"
                className={inputClass}
              />
            </span>
          </label>

          <label className="flex flex-col gap-2 text-xs font-semibold text-foreground">
            Kata Sandi
            <span className="relative block">
              <Lock className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Minimal 8 karakter"
                className={inputClass}
              />
            </span>
          </label>

          {error && <p role="alert" className="rounded-xl bg-destructive/10 px-3.5 py-3 text-xs font-medium leading-5 text-destructive">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-3.5 text-sm font-semibold text-primary-foreground shadow-sm disabled:cursor-not-allowed disabled:opacity-70"
          >
            {loading && <Loader2 className="size-4 animate-spin" />}
            {loading ? 'Memproses…' : 'Daftar Sekarang'}
          </button>
        </form>
      </div>
    </AuthShell>
  )
}
