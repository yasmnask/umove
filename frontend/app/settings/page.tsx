'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { AuthenticatedShell } from '@/components/authenticated-shell'
import { Bell, Check, LockKeyhole, Palette, Save, UserRound } from 'lucide-react'
import { roleLabel } from '@/lib/auth'
import { getBusinessProfile, getProfessionalProfile } from '@/lib/profile-api'
import { useAuthUser } from '@/lib/use-auth-user'

export default function SettingsPage() {
  const user = useAuthUser()
  const [saved, setSaved] = useState(false)
  const [emailUpdates, setEmailUpdates] = useState(true)
  const [weeklySummary, setWeeklySummary] = useState(true)
  const [profileName, setProfileName] = useState('')
  const businessLabel = user?.role === 'umkm' ? 'Nama usaha' : 'Profesi'
  const profileHref = user?.role === 'freelancer' ? '/professionals/me/edit' : user?.role === 'admin' ? '/admin' : '/business/profile'

  useEffect(() => {
    if (!user) return

    let active = true
    if (user.role === 'umkm') {
      getBusinessProfile()
        .then(({ profile }) => { if (active) setProfileName(profile?.business_name ?? '') })
        .catch(() => { if (active) setProfileName('') })
    } else if (user.role === 'freelancer') {
      getProfessionalProfile()
        .then(({ profile }) => { if (active) setProfileName(profile?.name ?? '') })
        .catch(() => { if (active) setProfileName('') })
    }

    return () => { active = false }
  }, [user?.role])

  return (
    <AuthenticatedShell>
      <main className="min-h-screen bg-muted/35 px-5 py-8 sm:px-8 sm:py-12">
        <div className="mx-auto max-w-4xl">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Preferensi akun</p>
            <h1 className="mt-2 font-serif text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">Pengaturan</h1>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">Atur profil, notifikasi, dan pengalaman UMKM Growth sesuai kebutuhanmu.</p>
          </div>
          <div className="mt-8 grid gap-5">
            <SettingsCard icon={UserRound} title="Profil dan akun" description="Informasi dasar yang tampil di ruang kolaborasi.">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Nama">
                  <input className="settings-input" value={user?.name ?? ''} readOnly />
                </Field>
                <Field label={businessLabel}>
                  <input className="settings-input" value={profileName || (user ? 'Belum diisi' : 'Memuat...')} readOnly />
                </Field>
                <Field label="Email">
                  <input className="settings-input" type="email" value={user?.email ?? ''} readOnly />
                </Field>
                <Field label="Role">
                  <input className="settings-input" value={user ? roleLabel(user.role) : 'Memuat...'} readOnly />
                </Field>
              </div>
              <p className="mt-3 text-xs leading-5 text-muted-foreground">Kelola informasi profil melalui <Link href={profileHref} className="font-semibold text-primary hover:underline">halaman profil</Link>.</p>
            </SettingsCard>
            <SettingsCard icon={Bell} title="Notifikasi" description="Pilih pembaruan yang ingin kamu terima.">
              <Toggle label="Pembaruan proyek dan kolaborasi" checked={emailUpdates} onChange={setEmailUpdates} />
              <Toggle label="Ringkasan pertumbuhan mingguan" checked={weeklySummary} onChange={setWeeklySummary} />
            </SettingsCard>
            <SettingsCard icon={Palette} title="Tampilan" description="Preferensi tampilan akan mengikuti sistem perangkatmu.">
              <div className="flex items-center justify-between rounded-2xl border border-border bg-background p-4">
                <div>
                  <p className="text-sm font-medium">Tema aplikasi</p>
                  <p className="mt-1 text-xs text-muted-foreground">Mode terang aktif untuk fokus dan keterbacaan.</p>
                </div>
                <span className="rounded-full bg-secondary px-3 py-1.5 text-xs font-medium text-secondary-foreground">Terang</span>
              </div>
            </SettingsCard>
            <SettingsCard icon={LockKeyhole} title="Keamanan" description="Kelola akses dan keamanan akunmu.">
              <button className="rounded-xl border border-border bg-card px-4 py-3 text-sm font-medium hover:bg-secondary">Ubah kata sandi</button>
            </SettingsCard>
          </div>
          <div className="mt-6 flex justify-end">
            <button
              onClick={() => {
                setSaved(true)
                window.setTimeout(() => setSaved(false), 2200)
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:bg-chart-5"
            >
              {saved ? <Check className="size-4" /> : <Save className="size-4" />}
              {saved ? 'Tersimpan' : 'Simpan perubahan'}
            </button>
          </div>
        </div>
      </main>
    </AuthenticatedShell>
  )
}

function SettingsCard({ icon: Icon, title, description, children }: { icon: typeof UserRound; title: string; description: string; children: React.ReactNode }) {
  return (
    <section className="rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
      <div className="flex items-start gap-3">
        <span className="flex size-9 items-center justify-center rounded-xl bg-secondary text-primary">
          <Icon className="size-4" />
        </span>
        <div>
          <h2 className="font-semibold">{title}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        </div>
      </div>
      <div className="mt-6">{children}</div>
    </section>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-2 text-sm font-medium">
      <span>{label}</span>
      {children}
    </label>
  )
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (value: boolean) => void }) {
  return (
    <button type="button" onClick={() => onChange(!checked)} className="flex w-full items-center justify-between gap-4 border-b border-border py-4 text-left last:border-b-0">
      <span className="text-sm font-medium">{label}</span>
      <span className={`relative h-6 w-11 rounded-full transition ${checked ? 'bg-primary' : 'bg-muted'}`}>
        <span className={`absolute top-1 size-4 rounded-full bg-white transition ${checked ? 'left-6' : 'left-1'}`} />
      </span>
    </button>
  )
}
