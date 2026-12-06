'use client'

import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  MapPin,
  Save,
  Store,
  UsersRound,
} from 'lucide-react'
import { UMoveShell } from '@/components/umove-shell'
import { useAuthUser } from '@/lib/use-auth-user'
import {
  getBusinessProfile,
  profileErrorMessage,
  saveBusinessProfile,
  type BusinessProfile,
} from '@/lib/profile-api'

type ProfileForm = {
  business_name: string
  owner_name: string
  category: string
  location: string
  description: string
}

const emptyForm: ProfileForm = {
  business_name: '',
  owner_name: '',
  category: '',
  location: '',
  description: '',
}

const sectors = [
  'Kriya, Batik & Fesyen',
  'Kuliner',
  'Pertanian & Perkebunan',
  'Retail & Perdagangan',
  'Jasa',
  'Teknologi & Digital',
  'Kesehatan & Kecantikan',
  'Pendidikan',
  'Lainnya',
]

const inputClass =
  'w-full rounded-xl border border-input bg-muted/45 px-3.5 py-2.5 text-[13px] outline-none ring-primary/15 placeholder:text-muted-foreground focus:border-primary/40 focus:ring-4'

function formFromProfile(profile: BusinessProfile | null): ProfileForm {
  if (!profile) return emptyForm
  return {
    business_name: profile.business_name,
    owner_name: profile.owner_name ?? '',
    category: profile.category ?? '',
    location: profile.location ?? '',
    description: profile.description ?? '',
  }
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  return parts.slice(0, 2).map((part) => part[0]?.toUpperCase() ?? '').join('')
}

export default function BusinessProfilePage() {
  const user = useAuthUser()
  const [profile, setProfile] = useState<BusinessProfile | null>(null)
  const [form, setForm] = useState<ProfileForm>(emptyForm)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [formError, setFormError] = useState('')
  const [success, setSuccess] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    setLoading(true)
    setLoadError('')

    getBusinessProfile()
      .then((result) => {
        if (!active) return
        setProfile(result.profile)
        setForm(formFromProfile(result.profile))
      })
      .catch((caught) => {
        if (active) setLoadError(profileErrorMessage(caught))
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [attempt])

  useEffect(() => {
    if (profile || !user?.name) return
    setForm((current) => (current.owner_name ? current : { ...current, owner_name: user.name }))
  }, [profile, user?.name])

  const completeness = useMemo(() => {
    const checks = [form.business_name, form.owner_name, form.category, form.location, form.description]
    return Math.round((checks.filter((value) => value.trim() !== '').length / checks.length) * 100)
  }, [form])

  function update(field: keyof ProfileForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }))
    setSuccess('')
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError('')
    setSuccess('')

    if (!form.business_name.trim()) {
      setFormError('Nama usaha wajib diisi.')
      return
    }

    setSaving(true)

    try {
      const result = await saveBusinessProfile({
        business_name: form.business_name.trim(),
        owner_name: form.owner_name.trim() || null,
        category: form.category.trim() || null,
        location: form.location.trim() || null,
        description: form.description.trim() || null,
      })
      setProfile(result.profile)
      setForm(formFromProfile(result.profile))
      setSuccess('Profil berhasil disimpan.')
    } catch (caught) {
      setFormError(profileErrorMessage(caught))
    } finally {
      setSaving(false)
    }
  }

  return (
    <UMoveShell>
      <section className="px-5 py-6 sm:px-7 lg:px-9 lg:py-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="font-serif text-[30px] font-bold tracking-[-0.04em] sm:text-[34px]">Profil Usaha</h1>
            <p className="mt-1.5 max-w-2xl text-[13px] leading-6 text-muted-foreground">
              Lengkapi identitas usaha agar hasil analisis dan rekomendasi lebih relevan.
            </p>
          </div>
          <span className={`w-fit rounded-full px-3.5 py-1.5 text-[10px] font-semibold ${completeness === 100 ? 'bg-secondary text-secondary-foreground' : 'bg-accent text-accent-foreground'}`}>
            {completeness === 100 ? 'Profil Lengkap 100%' : `Profil ${completeness}%`}
          </span>
        </div>

        {loadError && !profile ? (
          <div className="mt-8 rounded-[1.35rem] border border-destructive/20 bg-card p-6">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 size-5 shrink-0 text-destructive" />
              <div>
                <h2 className="font-serif text-xl font-semibold">Profil usaha belum dapat dimuat</h2>
                <p role="alert" className="mt-2 text-sm leading-6 text-muted-foreground">{loadError}</p>
                <button type="button" onClick={() => setAttempt((value) => value + 1)} className="mt-4 rounded-full bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground">
                  Coba lagi
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-6 grid gap-4 lg:grid-cols-[minmax(250px,0.56fr)_1.44fr]">
            <aside className="h-fit rounded-[1.15rem] border border-border/70 bg-card p-5 shadow-[0_16px_44px_-40px_rgba(46,93,150,0.4)] sm:p-6">
              <div className="flex items-center gap-4">
                <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-secondary font-serif text-lg font-semibold text-primary">
                  {initials(form.business_name || 'Usaha')}
                </span>
                <div className="min-w-0">
                  <p className="truncate font-serif text-[17px] font-semibold">{loading ? 'Memuat usaha…' : form.business_name || 'Nama usaha belum diisi'}</p>
                  <p className="mt-1 truncate text-[11px] text-muted-foreground">Pemilik: {form.owner_name || user?.name || 'Belum diisi'}</p>
                </div>
              </div>

              <div className="mt-5 border-t border-border/70 pt-2">
                <InfoRow label="Sektor Usaha" value={form.category || 'Belum diisi'} />
                <InfoRow label="Skala Usaha" value={profile?.employee_count || 'Belum diisi'} />
                <InfoRow label="Komunitas" value="UMKM Tuban Mbois" />
              </div>

              <div className="mt-4 flex items-center gap-2 rounded-xl bg-secondary/65 px-3.5 py-2.5 text-[10px] leading-5 text-secondary-foreground">
                <MapPin className="size-4 shrink-0" />
                {form.location || 'Domisili usaha belum diisi'}
              </div>
            </aside>

            <form onSubmit={submit} className="rounded-[1.15rem] border border-border/70 bg-card p-5 shadow-[0_16px_44px_-40px_rgba(46,93,150,0.4)] sm:p-6">
              <div className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                  <Store className="size-4" />
                </span>
                <div>
                  <h2 className="font-serif text-[20px] font-semibold">Informasi Identitas Usaha</h2>
                  <p className="mt-1 text-[11px] leading-5 text-muted-foreground">Data ini menjadi konteks utama untuk assessment dan rekomendasi.</p>
                </div>
              </div>

              <div className="mt-5 border-t border-border/70 pt-5">
                {loading ? (
                  <div role="status" className="flex items-center gap-2 py-8 text-sm text-muted-foreground">
                    <Loader2 className="size-4 animate-spin" /> Memuat profil usaha…
                  </div>
                ) : (
                  <>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field label="Nama Usaha" htmlFor="business-name">
                        <input
                          id="business-name"
                          required
                          maxLength={120}
                          value={form.business_name}
                          onChange={(event) => update('business_name', event.target.value)}
                          placeholder="Contoh: Batik Sekar Tuan"
                          className={inputClass}
                        />
                      </Field>

                      <Field label="Nama Pemilik" htmlFor="owner-name">
                        <input
                          id="owner-name"
                          maxLength={100}
                          value={form.owner_name}
                          onChange={(event) => update('owner_name', event.target.value)}
                          placeholder="Contoh: Sari Rahmawati"
                          className={inputClass}
                        />
                      </Field>

                      <Field label="Bidang Usaha" htmlFor="business-category">
                        <input
                          id="business-category"
                          list="business-sectors"
                          maxLength={80}
                          value={form.category}
                          onChange={(event) => update('category', event.target.value)}
                          placeholder="Pilih bidang usaha"
                          className={inputClass}
                        />
                        <datalist id="business-sectors">
                          {sectors.map((sector) => <option key={sector} value={sector} />)}
                        </datalist>
                      </Field>

                      <Field label="Domisili Usaha" htmlFor="business-location">
                        <input
                          id="business-location"
                          maxLength={150}
                          value={form.location}
                          onChange={(event) => update('location', event.target.value)}
                          placeholder="Contoh: Kabupaten Tuban, Jawa Timur"
                          className={inputClass}
                        />
                      </Field>
                    </div>

                    <div className="mt-5">
                      <Field label="Deskripsi Singkat Usaha" htmlFor="business-description">
                        <textarea
                          id="business-description"
                          rows={4}
                          maxLength={2000}
                          value={form.description}
                          onChange={(event) => update('description', event.target.value)}
                          placeholder="Ceritakan produk, cara produksi, dan pasar usaha Anda."
                          className={`${inputClass} min-h-[112px] resize-y leading-6`}
                        />
                      </Field>
                    </div>

                    {formError && <p role="alert" className="mt-5 rounded-xl bg-destructive/10 px-3.5 py-3 text-xs font-medium leading-5 text-destructive">{formError}</p>}
                    {success && (
                      <p role="status" className="mt-5 flex items-center gap-2 rounded-xl bg-accent/70 px-3.5 py-3 text-xs font-medium leading-5 text-accent-foreground">
                        <CheckCircle2 className="size-4" /> {success}
                      </p>
                    )}

                    <div className="mt-7 flex flex-col items-start justify-between gap-3 border-t border-border/70 pt-5 sm:flex-row sm:items-center">
                      <p className="flex items-center gap-2 text-[11px] text-muted-foreground">
                        <UsersRound className="size-3.5" /> Perubahan langsung tersimpan ke akun UMKM Anda.
                      </p>
                      <button
                        type="submit"
                        disabled={saving}
                        className="inline-flex items-center justify-center gap-2 rounded-full bg-foreground px-4 py-2.5 text-[12px] font-semibold text-background shadow-sm disabled:cursor-not-allowed disabled:opacity-70"
                      >
                        {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
                        {saving ? 'Menyimpan…' : 'Simpan Perubahan Profil'}
                      </button>
                    </div>
                  </>
                )}
              </div>
            </form>
          </div>
        )}
      </section>
    </UMoveShell>
  )
}

function Field({ label, htmlFor, children }: { label: string; htmlFor: string; children: ReactNode }) {
  return (
    <label htmlFor={htmlFor} className="flex flex-col gap-2 text-xs font-semibold text-foreground">
      {label}
      {children}
    </label>
  )
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-border/50 py-3 text-xs last:border-0">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-right font-semibold">{value}</span>
    </div>
  )
}
