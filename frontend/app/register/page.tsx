'use client'

import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import { BriefcaseBusiness, Eye, EyeOff, Loader2, Lock, Mail, Store, UserRound } from 'lucide-react'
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
  'w-full rounded-xl border border-input bg-muted/45 py-2.5 pl-10 pr-4 text-[13px] outline-none ring-primary/15 placeholder:text-muted-foreground focus:border-primary/40 focus:ring-4'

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
  const [showPassword, setShowPassword] = useState(false)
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
        <h2 className="font-serif text-[25px] font-bold tracking-[-0.035em] sm:text-[28px]">Buat Akun U-MOVE</h2>
        <p className="mt-1.5 text-[13px] leading-5 text-muted-foreground">Pilih peran Anda untuk menyesuaikan fitur dasbor.</p>

        <form onSubmit={submit} className="mt-5 flex flex-col gap-3.5">
          <fieldset>
            <legend className="sr-only">Pilih peran akun</legend>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {roles.map(({ value, title, subtitle, icon: Icon }) => {
                const selected = role === value
                return (
                  <button
                    type="button"
                    key={value}
                    onClick={() => setRole(value)}
                    aria-pressed={selected}
                    className={`flex items-center gap-3 rounded-xl border px-3.5 py-3 text-left transition ${
                      selected ? 'border-primary bg-secondary/70 ring-1 ring-primary/15' : 'border-border bg-card hover:border-primary/30'
                    }`}
                  >
                    <span className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${selected ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
                      <Icon className="size-4" />
                    </span>
                    <span>
                      <span className="block text-[13px] font-semibold">{title}</span>
                      <span className="mt-0.5 block text-[10px] text-muted-foreground">{subtitle}</span>
                    </span>
                  </button>
                )
              })}
            </div>
          </fieldset>

          <label className="flex flex-col gap-1.5 text-[11px] font-semibold text-foreground">
            Nama Lengkap
            <span className="relative block">
              <UserRound className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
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

          <label className="flex flex-col gap-1.5 text-[11px] font-semibold text-foreground">
            Email
            <span className="relative block">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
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

          <label className="flex flex-col gap-1.5 text-[11px] font-semibold text-foreground">
            Kata Sandi
            <span className="relative block">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Minimal 8 karakter"
                className={`${inputClass} pr-11`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                aria-pressed={showPassword}
                className="absolute right-2.5 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-primary"
              >
                {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </span>
          </label>

          {error && <p role="alert" className="rounded-xl bg-destructive/10 px-3.5 py-2.5 text-[11px] font-medium leading-5 text-destructive">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="mt-1 inline-flex items-center justify-center gap-2 rounded-full bg-foreground px-5 py-3 text-[13px] font-semibold text-background shadow-sm disabled:cursor-not-allowed disabled:opacity-70"
          >
            {loading && <Loader2 className="size-4 animate-spin" />}
            {loading ? 'Memproses…' : 'Daftar Sekarang'}
          </button>
        </form>
      </div>
    </AuthShell>
  )
}
