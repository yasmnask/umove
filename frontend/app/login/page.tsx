'use client'

import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import { Loader2, Lock, Mail } from 'lucide-react'
import { AuthShell } from '@/components/auth-shell'
import { ApiError, apiFetch, firstValidationError } from '@/lib/api'
import { safeNextPath, saveSession, type AuthUser } from '@/lib/auth'

type LoginResponse = {
  message: string
  user: AuthUser
  token: string
}

const inputClass =
  'w-full rounded-xl border border-input bg-muted/55 py-3 pl-11 pr-4 text-sm outline-none ring-primary/15 placeholder:text-muted-foreground focus:border-primary/40 focus:ring-4'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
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
        <h2 className="font-serif text-[30px] font-bold tracking-[-0.04em] sm:text-[34px]">Selamat Datang Kembali</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">Masuk menggunakan akun UMKM, Freelancer, atau Admin Anda.</p>

        <form onSubmit={submit} className="mt-7 flex flex-col gap-5">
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
                placeholder="sari@batiksekar.id"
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
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Masukkan kata sandi"
                className={inputClass}
              />
            </span>
          </label>

          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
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

          {remember ? null : <p className="text-[11px] leading-5 text-muted-foreground">Sesi hanya berlaku selama tab browser ini terbuka.</p>}
          {notice && <p role="status" className="rounded-xl bg-secondary px-3.5 py-3 text-xs leading-5 text-secondary-foreground">{notice}</p>}
          {error && <p role="alert" className="rounded-xl bg-destructive/10 px-3.5 py-3 text-xs font-medium leading-5 text-destructive">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="mt-1 inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-3.5 text-sm font-semibold text-primary-foreground shadow-sm disabled:cursor-not-allowed disabled:opacity-70"
          >
            {loading && <Loader2 className="size-4 animate-spin" />}
            {loading ? 'Memproses…' : 'Masuk ke Dashboard'}
          </button>
        </form>
      </div>
    </AuthShell>
  )
}
