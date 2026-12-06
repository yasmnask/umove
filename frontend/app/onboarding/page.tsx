'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, ArrowRight, Check, CircleHelp, Loader2, Plus, Save, Trash2 } from 'lucide-react'
import {
  getBusinessProfile,
  profileErrorMessage,
  saveBusinessProfile,
  type BusinessChannel,
  type BusinessLegality,
  type BusinessProfileInput,
} from '@/lib/profile-api'

type ProductForm = { name: string; price: string; category: string; status: string }
type ChannelForm = { name: string; status: string }
type LegalityForm = { name: string; status: string }

type BusinessForm = {
  business_name: string
  owner_name: string
  category: string
  established_year: string
  location: string
  employee_count: string
  description: string
  main_product: string
  target_customers: string
  sales_area: string
  product_count: string
  products: ProductForm[]
  digital_channels: ChannelForm[]
  legalities: LegalityForm[]
  goals: string[]
  target_statement: string
}

const steps = ['Tentang Usaha', 'Produk & Pelanggan', 'Digital', 'Legalitas', 'Tujuan', 'Selesai']
const goals = ['Meningkatkan penjualan', 'Memperkuat branding', 'Meningkatkan kehadiran di media sosial', 'Membuat website', 'Memperluas pasar', 'Mendapatkan pelanggan baru', 'Memperbaiki kemasan produk', 'Membuat konten promosi', 'Mengurus legalitas usaha', 'Mendapatkan bantuan profesional', 'Mengembangkan operasional usaha']
const channels = ['Instagram', 'TikTok', 'WhatsApp Business', 'Website', 'Marketplace', 'Google Business Profile']
const legalItems = ['NIB', 'SPP-IRT / PIRT', 'Sertifikasi Halal', 'Merek terdaftar', 'NPWP usaha']
const businessCategories = ['Makanan & Minuman', 'Fashion', 'Kecantikan', 'Kerajinan', 'Jasa', 'Pertanian', 'Perdagangan', 'Teknologi', 'Lainnya']
const employeeOptions = ['Hanya saya', '2-5 orang', '6-10 orang', 'Lebih dari 10 orang']
const salesAreaOptions = ['Lokal', 'Kota/Kabupaten', 'Antar kota', 'Nasional', 'Internasional']
const inputClass = 'w-full rounded-xl border border-input bg-background px-3 py-2 text-[12px] outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10'

function defaultChannels(): ChannelForm[] {
  return channels.map((name) => ({ name, status: 'Belum punya' }))
}

function defaultLegalities(): LegalityForm[] {
  return legalItems.map((name) => ({ name, status: 'Belum memiliki' }))
}

function initialForm(): BusinessForm {
  return {
    business_name: '',
    owner_name: '',
    category: '',
    established_year: '',
    location: '',
    employee_count: '',
    description: '',
    main_product: '',
    target_customers: '',
    sales_area: '',
    product_count: '',
    products: [],
    digital_channels: defaultChannels(),
    legalities: defaultLegalities(),
    goals: [],
    target_statement: '',
  }
}

export default function OnboardingPage() {
  const router = useRouter()
  const [step, setStep] = useState(0)
  const [form, setForm] = useState<BusinessForm>(initialForm)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')

    getBusinessProfile()
      .then((result) => {
        if (!active || !result.profile) return

        const profile = result.profile

        setForm({
          business_name: profile.business_name ?? '',
          owner_name: profile.owner_name ?? '',
          category: profile.category ?? '',
          established_year: profile.established_year ? String(profile.established_year) : '',
          location: profile.location ?? '',
          employee_count: profile.employee_count ?? '',
          description: profile.description ?? '',
          main_product: profile.main_product ?? '',
          target_customers: profile.target_customers ?? '',
          sales_area: profile.sales_area ?? '',
          product_count: profile.product_count ? String(profile.product_count) : '',
          products: (profile.products ?? []).map((product) => ({
            name: product.name,
            price: product.price ?? '',
            category: product.category ?? '',
            status: product.status ?? 'Aktif',
          })),
          digital_channels: mergeChannels(profile.digital_channels ?? []),
          legalities: mergeLegalities(profile.legalities ?? []),
          goals: profile.goals ?? [],
          target_statement: profile.target_statement ?? '',
        })
      })
      .catch((caught) => { if (active) setError(profileErrorMessage(caught)) })
      .finally(() => { if (active) setLoading(false) })

    return () => { active = false }
  }, [])

  const progress = Math.round((step / (steps.length - 1)) * 100)
  const summary = useMemo(() => ({
    name: form.business_name || 'Nama usaha belum diisi',
    category: form.category || 'Kategori belum diisi',
    location: form.location || 'Lokasi belum diisi',
  }), [form.business_name, form.category, form.location])

  function updateForm(patch: Partial<BusinessForm>) {
    setForm((current) => ({ ...current, ...patch }))
    setSaved(false)
  }

  function toggleGoal(goal: string) {
    setForm((current) => ({
      ...current,
      goals: current.goals.includes(goal) ? current.goals.filter((item) => item !== goal) : [...current.goals, goal],
    }))
    setSaved(false)
  }

  function updateChannel(name: string, status: string) {
    setForm((current) => ({
      ...current,
      digital_channels: current.digital_channels.map((channel) => channel.name === name ? { ...channel, status } : channel),
    }))
    setSaved(false)
  }

  function updateLegality(name: string, status: string) {
    setForm((current) => ({
      ...current,
      legalities: current.legalities.map((item) => item.name === name ? { ...item, status } : item),
    }))
    setSaved(false)
  }

  function addProduct() {
    setForm((current) => ({
      ...current,
      products: [...current.products, { name: '', price: '', category: '', status: 'Aktif' }],
    }))
    setSaved(false)
  }

  function updateProduct(index: number, patch: Partial<ProductForm>) {
    setForm((current) => ({
      ...current,
      products: current.products.map((product, productIndex) => productIndex === index ? { ...product, ...patch } : product),
    }))
    setSaved(false)
  }

  function removeProduct(index: number) {
    setForm((current) => ({
      ...current,
      products: current.products.filter((_, productIndex) => productIndex !== index),
    }))
    setSaved(false)
  }

  async function save(nextPath?: string) {
    setError('')
    setSaved(false)

    if (!form.business_name.trim()) {
      setError('Nama usaha wajib diisi.')
      setStep(0)
      return
    }

    const payload: BusinessProfileInput = {
      business_name: form.business_name.trim(),
      owner_name: form.owner_name.trim() || null,
      category: form.category.trim() || null,
      established_year: form.established_year ? Number(form.established_year) : null,
      location: form.location.trim() || null,
      employee_count: form.employee_count.trim() || null,
      description: form.description.trim() || null,
      main_product: form.main_product.trim() || null,
      target_customers: form.target_customers.trim() || null,
      sales_area: form.sales_area.trim() || null,
      product_count: form.product_count ? Number(form.product_count) : (form.products.length || null),
      products: form.products
        .map((product) => ({
          name: product.name.trim(),
          price: product.price.trim() || null,
          category: product.category.trim() || null,
          status: product.status.trim() || null,
        }))
        .filter((product) => product.name),
      digital_channels: form.digital_channels.map((channel) => ({ name: channel.name, status: channel.status || null })),
      legalities: form.legalities.map((item) => ({ name: item.name, status: item.status || null })),
      goals: form.goals,
      target_statement: form.target_statement.trim() || null,
    }

    setSaving(true)

    try {
      const result = await saveBusinessProfile(payload)
      setForm((current) => ({ ...current, business_name: result.profile.business_name }))
      setSaved(true)

      if (nextPath) {
        router.push(nextPath)
      }
    } catch (caught) {
      setError(profileErrorMessage(caught))
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="min-h-screen bg-[var(--app-page)]">
      <header className="border-b border-border/70 bg-card/80 backdrop-blur">
        <div className="mx-auto flex max-w-[1320px] items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2.5"><span className="flex size-8 items-center justify-center rounded-full border border-border bg-card font-serif text-[14px] font-semibold">U</span><span className="font-serif text-[20px] font-semibold tracking-[-0.02em]">U-MOVE</span></Link>
          <div className="flex items-center gap-3 text-[11px] text-muted-foreground"><span className="hidden sm:inline">Profil usaha</span><CircleHelp className="size-4" /></div>
        </div>
      </header>

      <div className="mx-auto max-w-[1120px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {loading ? (
          <div className="rounded-2xl border border-border bg-card p-6" role="status"><span className="inline-flex items-center gap-2 text-[12px] text-muted-foreground"><Loader2 className="size-4 animate-spin" />Memuat profil usaha...</span></div>
        ) : (
          <>
            <div className="mb-6">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Langkah {String(step + 1).padStart(2, '0')} dari 06</p>
                  <h1 className="mt-1.5 font-serif text-[30px] font-semibold leading-tight tracking-[-0.03em] sm:text-[34px]">Ceritakan tentang usahamu.</h1>
                  <p className="mt-1.5 max-w-xl text-[12px] leading-5 text-muted-foreground">Jawab beberapa pertanyaan ringan agar kami bisa memahami cerita dan kebutuhan usaha kamu.</p>
                </div>
                <span className="text-[11px] font-medium text-muted-foreground">{progress}% selesai</span>
              </div>
              <div className="mt-4 h-1.5 rounded-full bg-secondary"><div className="h-1.5 rounded-full bg-foreground transition-all duration-500" style={{ width: `${Math.max(progress, 8)}%` }} /></div>
              <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-6">{steps.map((label, index) => <button key={label} type="button" onClick={() => index <= step && setStep(index)} className={`text-left text-[10px] font-medium sm:text-[11px] ${index === step ? 'text-foreground' : index < step ? 'text-foreground' : 'text-muted-foreground'}`}><span className={`mr-1.5 inline-flex size-5 items-center justify-center rounded-full text-[10px] ${index < step ? 'bg-foreground text-background' : index === step ? 'bg-foreground text-background' : 'bg-muted'}`}>{index < step ? <Check className="size-3" /> : index + 1}</span>{label}</button>)}</div>
            </div>

            {error && <p role="alert" className="mb-4 rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-[12px] text-destructive">{error}</p>}

            <section className="rounded-2xl border border-border bg-card p-4 shadow-[0_12px_32px_-36px_rgba(46,93,150,0.4)] sm:p-6">
              {step === 0 && <StepOne form={form} updateForm={updateForm} />}
              {step === 1 && <StepTwo form={form} updateForm={updateForm} addProduct={addProduct} updateProduct={updateProduct} removeProduct={removeProduct} />}
              {step === 2 && <StepThree form={form} updateChannel={updateChannel} />}
              {step === 3 && <StepFour form={form} updateLegality={updateLegality} />}
              {step === 4 && <StepFive form={form} updateForm={updateForm} toggleGoal={toggleGoal} />}
              {step === 5 && <StepSix summary={summary} form={form} />}
            </section>

            <div className="mt-5 flex flex-col-reverse justify-between gap-3 sm:flex-row sm:items-center">
              <button type="button" onClick={() => setStep((current) => Math.max(current - 1, 0))} disabled={step === 0} className="inline-flex items-center justify-center gap-1.5 rounded-full px-3 py-2 text-[11px] font-medium text-muted-foreground hover:bg-muted disabled:invisible"><ArrowLeft className="size-3.5" />Kembali</button>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                {saved && <p role="status" className="text-[11px] font-medium text-foreground">Perubahan tersimpan di server.</p>}
                <button type="button" onClick={() => save('/business/profile')} disabled={saving} className="inline-flex items-center justify-center gap-1.5 rounded-full border border-border bg-card px-4 py-2 text-[11px] font-semibold disabled:opacity-60">{saving ? <Loader2 className="size-3.5 animate-spin" /> : <Save className="size-3.5" />}{saving ? 'Menyimpan...' : 'Simpan & lanjut nanti'}</button>
                {step === 5 ? (
                  <button type="button" onClick={() => save('/business/assessment')} disabled={saving} className="inline-flex items-center justify-center gap-1.5 rounded-full bg-foreground px-4 py-2 text-[11px] font-semibold text-background disabled:opacity-60">Mulai Penilaian Usaha<ArrowRight className="size-3.5" /></button>
                ) : (
                  <button type="button" onClick={() => setStep((current) => Math.min(current + 1, 5))} className="inline-flex items-center justify-center gap-1.5 rounded-full bg-foreground px-4 py-2 text-[11px] font-semibold text-background">Lanjut<ArrowRight className="size-3.5" /></button>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </main>
  )
}

type UpdateForm = (patch: Partial<BusinessForm>) => void

function StepOne({ form, updateForm }: { form: BusinessForm; updateForm: UpdateForm }) {
  return <div><SectionIntro eyebrow="01 · Tentang usaha" title="Beritahu kami sedikit tentang usahamu." description="Informasi dasar ini membantu kami mengenal usaha kamu lebih dekat." /><div className="mt-5 grid gap-5 sm:grid-cols-2"><Field label="Nama usaha"><input required className={inputClass} value={form.business_name} onChange={(event) => updateForm({ business_name: event.target.value })} /></Field><Field label="Nama pemilik"><input className={inputClass} value={form.owner_name} onChange={(event) => updateForm({ owner_name: event.target.value })} /></Field><Field label="Kategori usaha"><select className={inputClass} value={form.category} onChange={(event) => updateForm({ category: event.target.value })}><option value="">Pilih kategori</option>{form.category && !businessCategories.includes(form.category) && <option value={form.category}>{form.category}</option>}{businessCategories.map((category) => <option key={category} value={category}>{category}</option>)}</select></Field><Field label="Tahun mulai usaha"><input type="number" min="1900" max={new Date().getFullYear() + 1} className={inputClass} value={form.established_year} onChange={(event) => updateForm({ established_year: event.target.value })} /></Field><Field label="Lokasi usaha"><input className={inputClass} value={form.location} onChange={(event) => updateForm({ location: event.target.value })} /></Field><Field label="Jumlah karyawan"><select className={inputClass} value={form.employee_count} onChange={(event) => updateForm({ employee_count: event.target.value })}><option value="">Pilih jumlah</option>{form.employee_count && !employeeOptions.includes(form.employee_count) && <option value={form.employee_count}>{form.employee_count}</option>}{employeeOptions.map((option) => <option key={option} value={option}>{option}</option>)}</select></Field><div className="sm:col-span-2"><Field label="Deskripsi usaha" helper="Ceritakan apa yang membuat usaha kamu istimewa."><textarea className={`${inputClass} min-h-28 resize-y`} value={form.description} onChange={(event) => updateForm({ description: event.target.value })} /></Field></div></div></div>
}

function StepTwo({ form, updateForm, addProduct, updateProduct, removeProduct }: { form: BusinessForm; updateForm: UpdateForm; addProduct: () => void; updateProduct: (index: number, patch: Partial<ProductForm>) => void; removeProduct: (index: number) => void }) {
  return <div><SectionIntro eyebrow="02 · Produk & pelanggan" title="Apa yang kamu tawarkan?" description="Bantu kami memahami produk, harga, dan pelanggan yang ingin kamu layani." /><div className="mt-5 grid gap-5 sm:grid-cols-2"><Field label="Produk atau jasa utama"><input className={inputClass} value={form.main_product} onChange={(event) => updateForm({ main_product: event.target.value })} /></Field><Field label="Target pelanggan"><input className={inputClass} value={form.target_customers} onChange={(event) => updateForm({ target_customers: event.target.value })} /></Field><Field label="Area penjualan"><select className={inputClass} value={form.sales_area} onChange={(event) => updateForm({ sales_area: event.target.value })}><option value="">Pilih area</option>{form.sales_area && !salesAreaOptions.includes(form.sales_area) && <option value={form.sales_area}>{form.sales_area}</option>}{salesAreaOptions.map((option) => <option key={option} value={option}>{option}</option>)}</select></Field><Field label="Jumlah produk utama"><input type="number" min="0" className={inputClass} value={form.product_count} onChange={(event) => updateForm({ product_count: event.target.value })} /></Field></div><div className="mt-5 rounded-2xl bg-muted/60 p-4 sm:p-5"><div className="flex items-center justify-between gap-3"><div><h3 className="font-semibold">Daftar produk</h3><p className="mt-1 text-[10px] text-muted-foreground">Produk yang paling sering dibeli pelanggan kamu.</p></div><button type="button" onClick={addProduct} className="inline-flex items-center gap-1.5 rounded-lg bg-foreground px-3 py-2 text-[10px] font-semibold text-background"><Plus className="size-3.5" />Tambah produk</button></div><div className="mt-4 flex flex-col gap-2">{form.products.map((product, index) => <div key={index} className="grid gap-2 rounded-xl border border-border bg-background p-3 sm:grid-cols-[1.5fr_0.8fr_0.8fr_0.8fr_auto] sm:items-center"><input className={`${inputClass} py-2`} placeholder="Nama produk" value={product.name} onChange={(event) => updateProduct(index, { name: event.target.value })} /><input className={`${inputClass} py-2`} placeholder="Harga" value={product.price} onChange={(event) => updateProduct(index, { price: event.target.value })} /><input className={`${inputClass} py-2`} placeholder="Kategori" value={product.category} onChange={(event) => updateProduct(index, { category: event.target.value })} /><input className={`${inputClass} py-2`} placeholder="Status" value={product.status} onChange={(event) => updateProduct(index, { status: event.target.value })} /><button type="button" onClick={() => removeProduct(index)} className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-destructive" aria-label={`Hapus produk ${product.name || 'tanpa nama'}`}><Trash2 className="size-4" /></button></div>)}{form.products.length === 0 && <p className="rounded-xl border border-dashed border-border bg-background p-4 text-[12px] text-muted-foreground">Belum ada produk. Tambahkan produk utama usahamu.</p>}</div></div></div>
}

function StepThree({ form, updateChannel }: { form: BusinessForm; updateChannel: (name: string, status: string) => void }) {
  return <div><SectionIntro eyebrow="03 · Kehadiran digital" title="Seberapa dekat usahamu dengan pelanggan online?" description="Tidak ada jawaban yang salah. Kami ingin melihat kondisi digital usaha kamu saat ini." /><div className="mt-5 grid gap-3 sm:grid-cols-2">{form.digital_channels.map((channel) => <div key={channel.name} className="rounded-2xl border border-border p-4"><div className="flex items-center justify-between gap-3"><div><p className="font-medium">{channel.name}</p><p className="mt-1 text-[10px] text-muted-foreground">{channel.status === 'Belum punya' ? 'Belum terhubung' : 'Terhubung dengan usaha'}</p></div><select aria-label={`Status ${channel.name}`} className="rounded-lg border border-input bg-background px-2 py-2 text-[10px] outline-none focus:border-primary" value={channel.status} onChange={(event) => updateChannel(channel.name, event.target.value)}><option>Belum punya</option><option>Sudah punya</option><option>Aktif</option><option>Tidak aktif</option></select></div></div>)}</div></div>
}

function StepFour({ form, updateLegality }: { form: BusinessForm; updateLegality: (name: string, status: string) => void }) {
  return <div><SectionIntro eyebrow="04 · Legalitas & sertifikasi" title="Bagaimana kesiapan legalitas usahamu?" description="Informasi ini membantu kami memahami kesiapan usaha kamu. Kami tidak menerbitkan dokumen atau sertifikasi." /><div className="mt-5 flex flex-col gap-3">{form.legalities.map((item) => <div key={item.name} className="flex flex-col gap-3 rounded-2xl border border-border p-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="font-medium">{item.name}</p><p className="mt-1 text-[10px] text-muted-foreground">Status saat ini</p></div><select className="rounded-xl border border-input bg-background px-3 py-2.5 text-[12px] outline-none focus:border-primary" value={item.status} onChange={(event) => updateLegality(item.name, event.target.value)}><option>Sudah memiliki</option><option>Sedang dalam proses</option><option>Belum memiliki</option><option>Tidak relevan</option></select></div>)}</div></div>
}

function StepFive({ form, updateForm, toggleGoal }: { form: BusinessForm; updateForm: UpdateForm; toggleGoal: (goal: string) => void }) {
  return <div><SectionIntro eyebrow="05 · Tujuan usaha" title="Apa yang ingin kamu capai?" description="Pilih semua yang sesuai. Tujuan ini membantu menyusun gambaran pertumbuhan usaha kamu." /><div className="mt-5 flex flex-wrap gap-2.5">{goals.map((goal) => <button key={goal} type="button" onClick={() => toggleGoal(goal)} className={`rounded-full border px-4 py-2.5 text-[12px] transition ${form.goals.includes(goal) ? 'border-foreground bg-foreground font-medium text-background' : 'border-border bg-background text-muted-foreground hover:border-foreground/40'}`}>{form.goals.includes(goal) && <Check className="mr-1.5 inline size-3.5" />}{goal}</button>)}</div><div className="mt-5"><Field label="Ceritakan target usaha kamu" helper="Jawaban ini akan membantu kami memahami arah yang kamu inginkan."><textarea className={`${inputClass} min-h-32 resize-y`} value={form.target_statement} onChange={(event) => updateForm({ target_statement: event.target.value })} placeholder="Contoh: Saya ingin penjualan meningkat dan produk saya lebih dikenal di media sosial." /></Field></div></div>
}

function StepSix({ summary, form }: { summary: { name: string; category: string; location: string }; form: BusinessForm }) {
  const activeChannels = form.digital_channels.filter((channel) => channel.status === 'Aktif')
  const ownedLegalities = form.legalities.filter((item) => item.status === 'Sudah memiliki')

  return <div><SectionIntro eyebrow="06 · Ringkasan" title="Profil usaha kamu sudah siap." description="Periksa kembali informasi di bawah ini. Kamu bisa mengeditnya kapan saja." /><div className="mt-5 grid gap-4 sm:grid-cols-2"><SummaryCard title="Tentang Usaha"><p className="font-medium">{summary.name}</p><p className="mt-1 text-[12px] text-muted-foreground">{summary.category} · {summary.location}</p></SummaryCard><SummaryCard title="Produk & Pelanggan"><p className="font-medium">{form.products.length} produk utama</p><p className="mt-1 text-[12px] text-muted-foreground">{form.target_customers || 'Target pelanggan belum diisi'}</p></SummaryCard><SummaryCard title="Kehadiran Digital"><p className="font-medium">{activeChannels.length} kanal aktif</p><p className="mt-1 text-[12px] text-muted-foreground">{activeChannels.length > 0 ? activeChannels.map((channel) => channel.name).join(', ') : 'Belum ada kanal aktif'}</p></SummaryCard><SummaryCard title="Legalitas & Sertifikasi"><p className="font-medium">{ownedLegalities.length} dokumen dimiliki</p><p className="mt-1 text-[12px] text-muted-foreground">{ownedLegalities.length > 0 ? ownedLegalities.map((item) => item.name).join(', ') : 'Belum ada dokumen yang dicatat'}</p></SummaryCard><div className="sm:col-span-2"><SummaryCard title="Tujuan Usaha">{form.goals.length > 0 ? <div className="flex flex-wrap gap-2">{form.goals.map((goal) => <span key={goal} className="rounded-full bg-secondary px-2.5 py-1 text-[10px] font-medium text-foreground">{goal}</span>)}</div> : <p className="text-[12px] text-muted-foreground">Belum ada tujuan yang dipilih.</p>}</SummaryCard></div></div></div>
}

function SummaryCard({ title, children }: { title: string; children: React.ReactNode }) {
  return <div className="rounded-xl border border-border p-4"><div className="mb-3 flex items-center justify-between"><h3 className="text-[12px] font-semibold">{title}</h3></div>{children}</div>
}

function SectionIntro({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return <div><p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">{eyebrow}</p><h2 className="mt-2 font-serif text-[22px] font-semibold leading-tight tracking-[-0.02em] sm:text-[24px]">{title}</h2><p className="mt-1.5 max-w-2xl text-[12px] leading-5 text-muted-foreground">{description}</p></div>
}

function Field({ label, children, helper }: { label: string; children: React.ReactNode; helper?: string }) {
  return <label className="flex flex-col gap-1.5 text-[11px] font-semibold"><span>{label}</span>{children}{helper && <span className="text-[10px] font-normal leading-4 text-muted-foreground">{helper}</span>}</label>
}

function mergeChannels(values: BusinessChannel[]): ChannelForm[] {
  const map = new Map(values.map((item) => [item.name, item.status ?? 'Belum punya']))
  const known = channels.map((name) => ({ name, status: map.get(name) ?? 'Belum punya' }))
  const extras = values.filter((item) => !channels.includes(item.name)).map((item) => ({ name: item.name, status: item.status ?? 'Belum punya' }))

  return [...known, ...extras]
}

function mergeLegalities(values: BusinessLegality[]): LegalityForm[] {
  const map = new Map(values.map((item) => [item.name, item.status ?? 'Belum memiliki']))
  const known = legalItems.map((name) => ({ name, status: map.get(name) ?? 'Belum memiliki' }))
  const extras = values.filter((item) => !legalItems.includes(item.name)).map((item) => ({ name: item.name, status: item.status ?? 'Belum memiliki' }))

  return [...known, ...extras]
}
