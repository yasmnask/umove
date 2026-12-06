'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { ArrowLeft, ArrowRight, BriefcaseBusiness, Check, ExternalLink, Loader2, MapPin, Pencil, Plus, Trash2 } from 'lucide-react'
import { AuthGuard } from '@/components/auth-guard'
import { AuthenticatedShell } from '@/components/authenticated-shell'
import { updateSessionUser } from '@/lib/auth'
import { useAuthUser } from '@/lib/use-auth-user'
import {
  getProfessionalProfiles,
  serviceCategoryOptions,
  type ProfessionalProfile as DemoProfessionalProfile,
} from '@/lib/professional-directory'
import {
  getProfessionalProfile,
  getPublicProfessionalProfile,
  getServiceCategories,
  profileErrorMessage,
  saveProfessionalProfile,
  type PortfolioInput,
  type ProfessionalProfile as ApiProfessionalProfile,
  type ProfessionalProfileInput,
  type ProfessionalServiceInput,
  type ServiceCategoryOption,
} from '@/lib/profile-api'

type ViewService = {
  id: string
  title: string
  description: string
  categoryName: string
  skills: string[]
}

type ViewPortfolio = {
  id: string
  title: string
  description: string
  url?: string
}

type ViewProfile = {
  id: string
  name: string
  title: string
  handle: string | null
  location: string
  bio: string
  experience: string
  skills: string[]
  services: ViewService[]
  portfolios: ViewPortfolio[]
  isSample: boolean
}

function fromApiProfile(profile: ApiProfessionalProfile): ViewProfile {
  return {
    id: String(profile.id),
    name: profile.name,
    title: profile.title ?? '',
    handle: profile.handle,
    location: profile.location ?? '',
    bio: profile.bio ?? '',
    experience: profile.experience ?? '',
    skills: profile.skills ?? [],
    services: (profile.services ?? []).map((service) => ({
      id: String(service.id),
      title: service.title,
      description: service.description ?? '',
      categoryName: service.category?.name ?? 'Kategori layanan',
      skills: service.skills ?? [],
    })),
    portfolios: (profile.portfolios ?? []).map((item) => ({
      id: String(item.id),
      title: item.title,
      description: item.description ?? '',
      url: item.url ?? undefined,
    })),
    isSample: profile.is_sample,
  }
}

function fromDemoProfile(profile: DemoProfessionalProfile): ViewProfile {
  return {
    id: profile.id,
    name: profile.name,
    title: profile.title,
    handle: profile.handle.replace(/^@+/, ''),
    location: profile.location,
    bio: profile.bio,
    experience: profile.experience,
    skills: profile.skills,
    services: profile.services.map((service) => ({
      id: service.id,
      title: service.title,
      description: service.description,
      categoryName: serviceCategoryOptions.find((option) => option.id === service.categoryId)?.name ?? 'Kategori layanan',
      skills: service.skills,
    })),
    portfolios: profile.portfolio.map((item) => ({
      id: item.id,
      title: item.title,
      description: item.description,
      url: item.url,
    })),
    isSample: true,
  }
}

function usePublicProfile(profileId: string) {
  const [profile, setProfile] = useState<ViewProfile | null>(null)
  const [ready, setReady] = useState(false)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    setReady(false)
    setError('')

    if (/^\d+$/.test(profileId)) {
      getPublicProfessionalProfile(profileId)
        .then((result) => { if (active) setProfile(fromApiProfile(result.profile)) })
        .catch((caught) => { if (active) setError(profileErrorMessage(caught)) })
        .finally(() => { if (active) setReady(true) })

      return () => { active = false }
    }

    const demo = getProfessionalProfiles().find((item) => item.id === profileId) ?? null
    setProfile(demo ? fromDemoProfile(demo) : null)
    setReady(true)

    return () => { active = false }
  }, [profileId, attempt])

  return { profile, ready, error, retry: () => setAttempt((value) => value + 1) }
}

export function ProfessionalProfileView({ profileId }: { profileId: string }) {
  const { profile, ready, error, retry } = usePublicProfile(profileId)
  const user = useAuthUser()
  const canManage = user?.role === 'freelancer'

  return (
    <main className="px-4 py-5 text-foreground sm:px-6 lg:px-8 lg:py-7">
      <div className="mx-auto max-w-[1320px]">
            <Link href="/discover?type=professionals" className="inline-flex items-center gap-2 text-[11px] font-medium text-muted-foreground hover:text-foreground">
              <ArrowLeft className="size-3.5" /> Kembali ke Temukan Profesional
            </Link>

            {!ready ? (
              <p className="mt-6 inline-flex items-center gap-2 text-[12px] text-muted-foreground"><Loader2 className="size-4 animate-spin" />Memuat profil...</p>
            ) : error ? (
              <section className="mt-5 rounded-2xl border border-border bg-card p-5 sm:p-6">
                <h1 className="font-serif text-[24px] font-bold tracking-[-0.03em]">Profil belum dapat dimuat</h1>
                <p role="alert" className="mt-2 text-[12px] leading-5 text-muted-foreground">{error}</p>
                <button type="button" onClick={retry} className="mt-4 inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-[11px] font-semibold">Coba lagi</button>
              </section>
            ) : !profile ? (
              <section className="mt-5 rounded-2xl border border-border bg-card p-5 sm:p-6">
                <h1 className="font-serif text-[24px] font-bold tracking-[-0.03em]">Profil tidak ditemukan</h1>
                <p className="mt-2 text-[12px] leading-5 text-muted-foreground">Profil ini tidak tersedia di direktori saat ini.</p>
                <Link href="/discover?type=professionals" className="mt-4 inline-flex items-center gap-2 text-[11px] font-semibold text-primary">Jelajahi profesional <ArrowRight className="size-3.5" /></Link>
              </section>
            ) : (
              <>
                {profile.isSample && <DemoNotice />}
                <section className="mt-4 rounded-2xl border border-border bg-card p-5 sm:p-6">
                  <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
                    <div className="flex items-start gap-4">
                      <span className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-secondary font-serif text-xl font-semibold text-primary">{initials(profile.name)}</span>
                      <div>
                        <h1 className="font-serif text-[26px] font-bold tracking-[-0.03em]">{profile.name}</h1>
                        <p className="mt-1 text-[12px] text-muted-foreground">{profile.title || 'Profesional'}{profile.handle ? ` · @${profile.handle}` : ''}</p>
                        <p className="mt-2 flex items-center gap-1.5 text-[11px] text-muted-foreground"><MapPin className="size-3.5" />{profile.location || 'Domisili belum ditambahkan'}</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Link href={`/projects/new?professional=${encodeURIComponent(profile.id)}`} className="inline-flex items-center gap-2 rounded-full bg-foreground px-4 py-2.5 text-[11px] font-semibold text-background">
                        Ajukan kolaborasi <ArrowRight className="size-3.5" />
                      </Link>
                      {canManage && (
                        <Link href="/professionals/me/edit" className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2.5 text-[11px] font-semibold">
                          <Pencil className="size-3.5" /> Kelola profil
                        </Link>
                      )}
                    </div>
                  </div>
                  <p className="mt-5 max-w-3xl text-[12px] leading-6 text-muted-foreground">{profile.bio || 'Deskripsi profil belum ditambahkan.'}</p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {profile.services.length > 0 ? Array.from(new Set(profile.services.map((service) => service.categoryName))).map((categoryName) => (
                      <span key={categoryName} className="rounded-full bg-secondary px-2.5 py-1 text-[10px] font-semibold text-primary">{categoryName}</span>
                    )) : <span className="text-[11px] text-muted-foreground">Kategori layanan belum ditambahkan.</span>}
                  </div>
                </section>

                <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
                  <div className="flex flex-col gap-4">
                    <section className="rounded-2xl border border-border bg-card p-4 sm:p-5">
                      <div className="flex items-center gap-2.5"><BriefcaseBusiness className="size-4 text-primary" /><h2 className="font-serif text-[20px] font-semibold">Layanan profesional</h2></div>
                      {profile.services.length > 0 ? <div className="mt-4 flex flex-col gap-3">{profile.services.map((service) => <article key={service.id} className="rounded-xl bg-muted/70 p-4"><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="text-[12px] font-semibold">{service.title}</h3><span className="rounded-full bg-card px-2.5 py-1 text-[9px] text-muted-foreground">{service.categoryName}</span></div><p className="mt-1.5 text-[11px] leading-5 text-muted-foreground">{service.description || 'Deskripsi layanan belum ditambahkan.'}</p>{service.skills.length > 0 && <div className="mt-3 flex flex-wrap gap-1.5">{service.skills.map((skill) => <span key={skill} className="rounded-full bg-card px-2.5 py-1 text-[9px] text-muted-foreground">{skill}</span>)}</div>}</article>)}</div> : <EmptyDetail>Belum ada layanan yang dicantumkan.</EmptyDetail>}
                    </section>

                    <section className="rounded-2xl border border-border bg-card p-4 sm:p-5">
                      <h2 className="font-serif text-[20px] font-semibold">Portofolio</h2>
                      {profile.portfolios.length > 0 ? <div className="mt-4 grid gap-3 sm:grid-cols-2">{profile.portfolios.map((item) => <PortfolioCard key={item.id} item={item} />)}</div> : <EmptyDetail>Belum ada item portofolio.</EmptyDetail>}
                    </section>
                  </div>

                  <aside className="flex flex-col gap-4">
                    <section className="rounded-2xl border border-border bg-card p-4">
                      <h2 className="font-serif text-[17px] font-semibold">Keahlian</h2>
                      {profile.skills.length > 0 ? <div className="mt-3 flex flex-wrap gap-1.5">{profile.skills.map((skill) => <span key={skill} className="rounded-full bg-muted px-2.5 py-1 text-[10px] text-muted-foreground">{skill}</span>)}</div> : <EmptyDetail>Keahlian belum ditambahkan.</EmptyDetail>}
                    </section>
                    <section className="rounded-2xl border border-border bg-card p-4">
                      <h2 className="font-serif text-[17px] font-semibold">Pengalaman</h2>
                      <p className="mt-2 whitespace-pre-line text-[11px] leading-5 text-muted-foreground">{profile.experience || 'Informasi pengalaman belum ditambahkan.'}</p>
                    </section>
                  </aside>
                </div>
              </>
            )}
          </div>
    </main>
  )
}

type EditableService = {
  clientId: string
  id?: number
  service_category_id: number | ''
  categoryName?: string
  title: string
  description: string
  skills: string
  active: boolean
}

type EditablePortfolio = {
  clientId: string
  id?: number
  title: string
  description: string
  url: string
}

export function ProfessionalProfileEditor() {
  const [ready, setReady] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')
  const [profileId, setProfileId] = useState<number | null>(null)
  const [categories, setCategories] = useState<ServiceCategoryOption[]>([])
  const [name, setName] = useState('')
  const [handle, setHandle] = useState('')
  const [title, setTitle] = useState('')
  const [location, setLocation] = useState('')
  const [bio, setBio] = useState('')
  const [experience, setExperience] = useState('')
  const [skills, setSkills] = useState('')
  const [services, setServices] = useState<EditableService[]>([])
  const [portfolios, setPortfolios] = useState<EditablePortfolio[]>([])

  useEffect(() => {
    let active = true
    setReady(false)
    setError('')

    Promise.all([getProfessionalProfile(), getServiceCategories()])
      .then(([profileResult, categoryResult]) => {
        if (!active) return

        setCategories(categoryResult.categories)

        if (!profileResult.profile) {
          setName(profileResult.user.name)
          return
        }

        const profile = profileResult.profile
        setProfileId(profile.id)
        setName(profile.name)
        setHandle(profile.handle ?? '')
        setTitle(profile.title ?? '')
        setLocation(profile.location ?? '')
        setBio(profile.bio ?? '')
        setExperience(profile.experience ?? '')
        setSkills((profile.skills ?? []).join(', '))
        setServices(profile.services.map((service) => ({
          clientId: newClientId(),
          id: service.id,
          service_category_id: service.service_category_id,
          categoryName: service.category?.name,
          title: service.title,
          description: service.description ?? '',
          skills: (service.skills ?? []).join(', '),
          active: service.active,
        })))
        setPortfolios(profile.portfolios.map((item) => ({
          clientId: newClientId(),
          id: item.id,
          title: item.title,
          description: item.description ?? '',
          url: item.url ?? '',
        })))
      })
      .catch((caught) => { if (active) setError(profileErrorMessage(caught)) })
      .finally(() => { if (active) setReady(true) })

    return () => { active = false }
  }, [])

  const categoryOptions = useMemo(() => {
    const map = new Map<number, ServiceCategoryOption>()

    for (const category of categories) {
      map.set(category.id, category)
    }

    for (const service of services) {
      if (typeof service.service_category_id === 'number' && !map.has(service.service_category_id)) {
        map.set(service.service_category_id, {
          id: service.service_category_id,
          slug: '',
          name: service.categoryName ?? 'Kategori layanan',
          sort_order: 0,
        })
      }
    }

    return Array.from(map.values())
  }, [categories, services])

  function addService() {
    if (categoryOptions.length === 0) {
      setError('Kategori layanan belum tersedia. Hubungi admin.')
      return
    }

    const first = categoryOptions[0]
    setServices((current) => [...current, {
      clientId: newClientId(),
      service_category_id: first.id,
      categoryName: first.name,
      title: '',
      description: '',
      skills: '',
      active: true,
    }])
    setSaved(false)
  }

  function updateService(clientId: string, patch: Partial<EditableService>) {
    setServices((current) => current.map((service) => service.clientId === clientId ? { ...service, ...patch } : service))
    setSaved(false)
  }

  function removeService(clientId: string) {
    setServices((current) => current.filter((service) => service.clientId !== clientId))
    setSaved(false)
  }

  function addPortfolio() {
    setPortfolios((current) => [...current, {
      clientId: newClientId(),
      title: '',
      description: '',
      url: '',
    }])
    setSaved(false)
  }

  function updatePortfolio(clientId: string, patch: Partial<EditablePortfolio>) {
    setPortfolios((current) => current.map((item) => item.clientId === clientId ? { ...item, ...patch } : item))
    setSaved(false)
  }

  function removePortfolio(clientId: string) {
    setPortfolios((current) => current.filter((item) => item.clientId !== clientId))
    setSaved(false)
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSaved(false)

    if (!name.trim()) {
      setError('Nama wajib diisi.')
      return
    }

    for (const [index, service] of services.entries()) {
      if (!service.service_category_id) {
        setError(`Kategori layanan pada layanan ${index + 1} belum dipilih.`)
        return
      }

      if (!service.title.trim()) {
        setError(`Judul layanan ${index + 1} wajib diisi.`)
        return
      }
    }

    const payload: ProfessionalProfileInput = {
      name: name.trim(),
      handle: handle.trim() || null,
      title: title.trim() || null,
      location: location.trim() || null,
      bio: bio.trim() || null,
      experience: experience.trim() || null,
      skills: splitTags(skills),
      services: services.map((service): ProfessionalServiceInput => ({
        ...(service.id ? { id: service.id } : {}),
        service_category_id: Number(service.service_category_id),
        title: service.title.trim(),
        description: service.description.trim() || null,
        skills: splitTags(service.skills),
        active: service.active,
      })),
      portfolios: portfolios.map((item): PortfolioInput => ({
        ...(item.id ? { id: item.id } : {}),
        title: item.title.trim(),
        description: item.description.trim() || null,
        url: item.url.trim() || null,
      })),
    }

    setSaving(true)

    try {
      const result = await saveProfessionalProfile(payload)
      const profile = result.profile
      setProfileId(profile.id)
      setName(profile.name)
      setHandle(profile.handle ?? '')
      setTitle(profile.title ?? '')
      setLocation(profile.location ?? '')
      setBio(profile.bio ?? '')
      setExperience(profile.experience ?? '')
      setSkills((profile.skills ?? []).join(', '))
      setServices(profile.services.map((service, index) => ({
        clientId: services[index]?.clientId ?? newClientId(),
        id: service.id,
        service_category_id: service.service_category_id,
        categoryName: service.category?.name,
        title: service.title,
        description: service.description ?? '',
        skills: (service.skills ?? []).join(', '),
        active: service.active,
      })))
      setPortfolios(profile.portfolios.map((item, index) => ({
        clientId: portfolios[index]?.clientId ?? newClientId(),
        id: item.id,
        title: item.title,
        description: item.description ?? '',
        url: item.url ?? '',
      })))
      updateSessionUser({ name: result.user.name })
      setSaved(true)
    } catch (caught) {
      setError(profileErrorMessage(caught))
    } finally {
      setSaving(false)
    }
  }

  return (
    <AuthGuard allowedRoles={['freelancer']}>
      <AuthenticatedShell>
        <main className="min-h-0 px-5 py-6 sm:px-7 lg:px-9 lg:py-7">
          <div className="mx-auto max-w-[1080px]">
            <Link href={profileId ? `/professionals/${profileId}` : '/discover?type=professionals'} className="inline-flex items-center gap-2 text-[11px] font-medium text-muted-foreground hover:text-foreground"><ArrowLeft className="size-3.5" /> Kembali ke profil</Link>
            <div className="mt-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-primary">Profil Profesional</p>
              <h1 className="mt-1.5 font-serif text-[30px] font-bold tracking-[-0.04em] sm:text-[34px]">Kelola profil freelancer</h1>
              <p className="mt-1.5 max-w-2xl text-[13px] leading-6 text-muted-foreground">Lengkapi domisili, keahlian, pengalaman, layanan, dan portofolio agar UMKM memahami penawaranmu.</p>
            </div>

            {!ready ? <p className="mt-5 inline-flex items-center gap-2 text-[12px] text-muted-foreground"><Loader2 className="size-4 animate-spin" />Memuat profil...</p> : (
              <form onSubmit={submit} className="mt-5 flex flex-col gap-4">
                {error && <p role="alert" className="rounded-xl border border-destructive/30 bg-destructive/5 p-3.5 text-[11px] text-destructive">{error}</p>}

                <section className="rounded-2xl border border-border bg-card p-4 sm:p-5">
                  <h2 className="font-serif text-[20px] font-semibold">Informasi profil</h2>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <Field label="Nama"><input required value={name} onChange={(event) => { setName(event.target.value); setSaved(false) }} className={inputClass} /></Field>
                    <Field label="Username" helper="Huruf, angka, titik, garis bawah, atau tanda hubung."><input value={handle} onChange={(event) => { setHandle(event.target.value); setSaved(false) }} className={inputClass} placeholder="nama-pengguna" /></Field>
                    <Field label="Profesi"><input value={title} onChange={(event) => { setTitle(event.target.value); setSaved(false) }} className={inputClass} /></Field>
                    <Field label="Domisili"><input value={location} onChange={(event) => { setLocation(event.target.value); setSaved(false) }} className={inputClass} /></Field>
                    <div className="sm:col-span-2"><Field label="Keahlian, pisahkan dengan koma"><input value={skills} onChange={(event) => { setSkills(event.target.value); setSaved(false) }} className={inputClass} /></Field></div>
                    <div className="sm:col-span-2"><Field label="Tentang saya"><textarea rows={3} value={bio} onChange={(event) => { setBio(event.target.value); setSaved(false) }} className={inputClass} /></Field></div>
                    <div className="sm:col-span-2"><Field label="Pengalaman"><textarea rows={3} value={experience} onChange={(event) => { setExperience(event.target.value); setSaved(false) }} className={inputClass} /></Field></div>
                  </div>
                </section>

                <section className="rounded-2xl border border-border bg-card p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-4"><div><h2 className="font-serif text-[20px] font-semibold">Layanan</h2><p className="mt-1 text-[11px] text-muted-foreground">Pilih kategori yang sesuai dengan layanan yang benar-benar kamu tawarkan.</p></div><button type="button" onClick={addService} className="inline-flex shrink-0 items-center gap-2 rounded-full border border-border px-3 py-1.5 text-[11px] font-semibold"><Plus className="size-3.5" /> Tambah</button></div>
                  <div className="mt-4 flex flex-col gap-3">
                    {services.map((service) => <fieldset key={service.clientId} className="rounded-xl bg-muted/70 p-3.5 sm:p-4"><div className="flex items-center justify-between gap-3"><legend className="text-[12px] font-semibold">Detail layanan</legend><button type="button" onClick={() => removeService(service.clientId)} className="rounded-lg p-2 text-muted-foreground hover:bg-card hover:text-destructive" aria-label={`Hapus layanan ${service.title || 'tanpa judul'}`}><Trash2 className="size-4" /></button></div><div className="mt-3 grid gap-3 sm:grid-cols-2"><Field label="Nama layanan"><input required value={service.title} onChange={(event) => updateService(service.clientId, { title: event.target.value })} className={inputClass} /></Field><Field label="Kategori"><select required value={service.service_category_id} onChange={(event) => { const categoryId = Number(event.target.value); updateService(service.clientId, { service_category_id: categoryId, categoryName: categoryOptions.find((category) => category.id === categoryId)?.name }) }} className={inputClass}>{categoryOptions.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></Field><div className="sm:col-span-2"><Field label="Deskripsi layanan"><textarea rows={3} value={service.description} onChange={(event) => updateService(service.clientId, { description: event.target.value })} className={inputClass} /></Field></div><div className="sm:col-span-2"><Field label="Keahlian terkait, pisahkan dengan koma"><input value={service.skills} onChange={(event) => updateService(service.clientId, { skills: event.target.value })} className={inputClass} /></Field></div><label className="flex items-center gap-2 text-[11px] sm:col-span-2"><input type="checkbox" checked={service.active} onChange={(event) => updateService(service.clientId, { active: event.target.checked })} /> Tampilkan layanan ini di profil publik</label></div></fieldset>)}
                    {services.length === 0 && <p className="rounded-xl bg-muted/70 p-3.5 text-[11px] text-muted-foreground">Belum ada layanan. Tambahkan layanan untuk tampil pada profil publikmu.</p>}
                  </div>
                </section>

                <section className="rounded-2xl border border-border bg-card p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-4"><div><h2 className="font-serif text-[20px] font-semibold">Portofolio</h2><p className="mt-1 text-[11px] text-muted-foreground">Tambahkan karya atau informasi pendukung.</p></div><button type="button" onClick={addPortfolio} className="inline-flex shrink-0 items-center gap-2 rounded-full border border-border px-3 py-1.5 text-[11px] font-semibold"><Plus className="size-3.5" /> Tambah</button></div>
                  <div className="mt-4 flex flex-col gap-3">{portfolios.map((item) => <fieldset key={item.clientId} className="rounded-xl bg-muted/70 p-3.5 sm:p-4"><div className="flex items-center justify-between gap-3"><legend className="text-[12px] font-semibold">Item portofolio</legend><button type="button" onClick={() => removePortfolio(item.clientId)} className="rounded-lg p-2 text-muted-foreground hover:bg-card hover:text-destructive" aria-label={`Hapus portofolio ${item.title || 'tanpa judul'}`}><Trash2 className="size-4" /></button></div><div className="mt-3 grid gap-3"><Field label="Judul"><input required value={item.title} onChange={(event) => updatePortfolio(item.clientId, { title: event.target.value })} className={inputClass} /></Field><Field label="Ringkasan"><textarea rows={3} value={item.description} onChange={(event) => updatePortfolio(item.clientId, { description: event.target.value })} className={inputClass} /></Field><Field label="Tautan (opsional)"><input type="url" value={item.url} onChange={(event) => updatePortfolio(item.clientId, { url: event.target.value })} className={inputClass} placeholder="https://..." /></Field></div></fieldset>)}{portfolios.length === 0 && <p className="rounded-xl bg-muted/70 p-3.5 text-[11px] text-muted-foreground">Belum ada item portofolio.</p>}</div>
                </section>

                <div className="flex flex-wrap items-center gap-3"><button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-full bg-foreground px-4 py-2.5 text-[11px] font-semibold text-background disabled:opacity-60">{saving ? <Loader2 className="size-3.5 animate-spin" /> : <Check className="size-3.5" />}{saving ? 'Menyimpan...' : 'Simpan profil'}</button>{saved && <p role="status" className="text-[11px] font-medium text-primary">Perubahan tersimpan di server.</p>}</div>
              </form>
            )}
          </div>
        </main>
      </AuthenticatedShell>
    </AuthGuard>
  )
}

function DemoNotice() {
  return <p className="mt-4 rounded-xl border border-border bg-secondary/65 p-3.5 text-[11px] leading-5 text-secondary-foreground">Profil ini adalah data contoh untuk pratinjau. Profil freelancer asli akan tampil setelah dibuat melalui pengelolaan profil.</p>
}

function EmptyDetail({ children }: { children: React.ReactNode }) {
  return <p className="mt-3 text-[11px] leading-5 text-muted-foreground">{children}</p>
}

function PortfolioCard({ item }: { item: ViewPortfolio }) {
  const safeUrl = item.url?.startsWith('https://') || item.url?.startsWith('http://') ? item.url : undefined

  return <article className="rounded-xl bg-muted/70 p-4"><h3 className="text-[12px] font-semibold">{item.title}</h3><p className="mt-1.5 text-[11px] leading-5 text-muted-foreground">{item.description}</p>{safeUrl && <a href={safeUrl} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-2 text-[11px] font-semibold text-primary">Lihat karya <ExternalLink className="size-3.5" /></a>}</article>
}

function Field({ label, helper, children }: { label: string; helper?: string; children: React.ReactNode }) {
  return <label className="flex flex-col gap-1.5 text-[11px] font-semibold">{label}{children}{helper && <span className="text-[10px] font-normal leading-4 text-muted-foreground">{helper}</span>}</label>
}

function splitTags(value: string) {
  return Array.from(new Set(value.split(',').map((item) => item.trim()).filter(Boolean)))
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  return parts.slice(0, 2).map((part) => part[0]?.toUpperCase() ?? '').join('')
}

function newClientId() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return `item-${Date.now()}-${Math.random().toString(36).slice(2)}`
}

const inputClass = 'w-full rounded-xl border border-input bg-card px-3 py-2.5 text-[12px] font-normal outline-none focus:ring-2 focus:ring-ring'
