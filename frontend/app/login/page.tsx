'use client'

import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import { Eye, EyeOff, Loader2, Lock, Mail } from 'lucide-react'
import { AuthShell } from '@/components/auth-shell'
import { ApiError, apiFetch, firstValidationError } from '@/lib/api'
import { safeNextPath, saveSession, type AuthUser } from '@/lib/auth'

type LoginResponse = {
  message: string
  user: AuthUser
  token: string
}

const inputClass =
  'w-full rounded-xl border border-input bg-muted/45 py-2.5 pl-10 pr-4 text-[13px] outline-none ring-primary/15 placeholder:text-muted-foreground focus:border-primary/40 focus:ring-4'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setNotice('')
    setLoading(true)

    try {
      const data = await apiFetch<LoginResponse>('/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      })
      saveSession(data.token, data.user, remember)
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
    <AuthShell active="login">
      <div className="mx-auto w-full max-w-[560px]">
        <h2 className="font-serif text-[25px] font-bold tracking-[-0.035em] sm:text-[28px]">Selamat Datang Kembali</h2>
        <p className="mt-1.5 text-[13px] leading-5 text-muted-foreground">Masuk menggunakan akun UMKM, Freelancer, atau Admin Anda.</p>

        <form onSubmit={submit} className="mt-5 flex flex-col gap-4">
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
                placeholder="sari@batiksekar.id"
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
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Masukkan kata sandi"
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

          <div className="flex flex-wrap items-center justify-between gap-3 text-[11px]">
            <label className="flex items-center gap-2 font-medium text-muted-foreground">
              <input
                type="checkbox"
                checked={remember}
                onChange={(event) => setRemember(event.target.checked)}
                className="size-4 rounded border-border accent-[var(--primary)]"
              />
              Ingat perangkat ini
            </label>
            <button
              type="button"
              onClick={() => setNotice('Pemulihan kata sandi belum tersedia. Silakan hubungi admin U-MOVE untuk bantuan.')}
              className="font-semibold text-primary hover:underline"
            >
              Lupa kata sandi?
            </button>
          </div>

          {remember ? null : <p className="text-[10px] leading-4 text-muted-foreground">Sesi hanya berlaku selama tab browser ini terbuka.</p>}
          {notice && <p role="status" className="rounded-xl bg-secondary px-3.5 py-2.5 text-[11px] leading-5 text-secondary-foreground">{notice}</p>}
          {error && <p role="alert" className="rounded-xl bg-destructive/10 px-3.5 py-2.5 text-[11px] font-medium leading-5 text-destructive">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="mt-1 inline-flex items-center justify-center gap-2 rounded-full bg-foreground px-5 py-3 text-[13px] font-semibold text-background shadow-sm disabled:cursor-not-allowed disabled:opacity-70"
          >
            {loading && <Loader2 className="size-4 animate-spin" />}
            {loading ? 'Memproses…' : 'Masuk ke Dashboard'}
          </button>
        </form>
      </div>
    </AuthShell>
  )
}
