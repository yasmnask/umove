'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { Loader2, RefreshCw, X } from 'lucide-react'
import { useAuthUser } from '@/lib/use-auth-user'
import { getServiceCategories, profileErrorMessage, type ServiceCategoryOption } from '@/lib/profile-api'
import {
  allowedPostTypesForRole,
  createPost,
  parseSkills,
  postErrorMessage,
  postModeOptions,
  postTypeOptions,
  postTypeText,
  updatePost,
  type Post,
  type PostInput,
  type PostMode,
  type PostType,
} from '@/lib/post-api'

type PostFormModalProps = {
  open: boolean
  mode?: 'create' | 'edit'
  post?: Post | null
  onClose: () => void
  onSaved: (post: Post) => void
}

export function PostFormModal({ open, mode = 'create', post = null, onClose, onSaved }: PostFormModalProps) {
  const user = useAuthUser()
  const [type, setType] = useState<PostType>('info')
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [budget, setBudget] = useState('')
  const [deadline, setDeadline] = useState('')
  const [modeValue, setModeValue] = useState<'' | PostMode>('')
  const [skillsText, setSkillsText] = useState('')
  const [categories, setCategories] = useState<ServiceCategoryOption[]>([])
  const [categoriesLoading, setCategoriesLoading] = useState(false)
  const [categoriesError, setCategoriesError] = useState('')
  const [categoriesAttempt, setCategoriesAttempt] = useState(0)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const allowedTypes = user ? allowedPostTypesForRole(user.role) : []
  const requiresCategory = type === 'need' || type === 'service'
  const selectedCategory = categories.find((category) => String(category.id) === categoryId)

  useEffect(() => {
    if (!open) return

    const allowed = user ? allowedPostTypesForRole(user.role) : []
    const defaultType = allowed[0] ?? 'info'

    if (mode === 'edit' && post) {
      setType(post.type)
      setTitle(post.title)
      setBody(post.body)
      setCategoryId(post.service_category_id ? String(post.service_category_id) : '')
      setBudget(post.budget ?? '')
      setDeadline(post.deadline ?? '')
      setModeValue(post.mode ?? '')
      setSkillsText((post.skills ?? []).join(', '))
    } else {
      setType(defaultType)
      setTitle('')
      setBody('')
      setCategoryId('')
      setBudget('')
      setDeadline('')
      setModeValue('')
      setSkillsText('')
    }

    setError('')
  }, [open, mode, post, user?.role])

  useEffect(() => {
    if (!open) return

    let active = true
    setCategoriesLoading(true)
    setCategoriesError('')

    getServiceCategories()
      .then((result) => { if (active) setCategories(result.categories) })
      .catch((caught) => { if (active) setCategoriesError(profileErrorMessage(caught)) })
      .finally(() => { if (active) setCategoriesLoading(false) })

    return () => { active = false }
  }, [open, categoriesAttempt])

  if (!open || !user || allowedTypes.length === 0) return null

  const availableTypeOptions = postTypeOptions.filter((option) => allowedTypes.includes(option.value))
  const cleanedSkills = parseSkills(skillsText).filter((skill) => (
    skill.toLowerCase() !== (selectedCategory?.name ?? '').toLowerCase()
  ))
  const submitDisabled = saving || (requiresCategory && (categoriesLoading || !!categoriesError || categories.length === 0))

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!allowedTypes.includes(type)) {
      setError('Jenis postingan tidak sesuai dengan peran akun.')
      return
    }

    if (requiresCategory && !categoryId) {
      setError('Pilih kategori layanan terlebih dahulu.')
      return
    }

    if (requiresCategory && categoriesLoading) {
      setError('Kategori layanan masih dimuat. Coba lagi sebentar.')
      return
    }

    if (requiresCategory && categoriesError) {
      setError('Kategori layanan belum tersedia. Muat ulang kategori terlebih dahulu.')
      return
    }

    if (requiresCategory && categories.length === 0) {
      setError('Belum ada kategori layanan aktif. Hubungi admin untuk menambahkan kategori.')
      return
    }

    if (!title.trim() || !body.trim()) {
      setError('Judul dan deskripsi postingan wajib diisi.')
      return
    }

    const input: PostInput = {
      type,
      title: title.trim(),
      body: body.trim(),
      service_category_id: categoryId ? Number(categoryId) : null,
      skills: cleanedSkills,
      budget: budget.trim() || null,
      deadline: deadline.trim() || null,
      mode: modeValue || null,
    }

    setSaving(true)
    setError('')

    try {
      const result = mode === 'edit' && post
        ? await updatePost(post.id, input)
        : await createPost(input)

      onSaved(result.post)
      onClose()
    } catch (caught) {
      setError(postErrorMessage(caught))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 sm:items-center sm:p-6"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="post-form-title"
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-2xl border border-border bg-card p-4 shadow-xl sm:rounded-2xl sm:p-5"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-primary">Feed Temukan</p>
            <h2 id="post-form-title" className="mt-1 font-serif text-[20px] font-semibold">
              {mode === 'edit' ? 'Edit postingan' : 'Buat postingan'}
            </h2>
          </div>
          <button type="button" onClick={onClose} disabled={saving} aria-label="Tutup formulir" className="rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-50">
            <X className="size-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-4 flex flex-col gap-4">
          <fieldset>
            <legend className="text-[11px] font-semibold">Jenis postingan</legend>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {availableTypeOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setType(option.value)}
                  className={`rounded-xl border p-3 text-left text-[11px] transition ${type === option.value ? 'border-primary bg-secondary text-primary' : 'border-border text-muted-foreground hover:bg-muted'}`}
                >
                  <span className="block font-semibold">{option.label}</span>
                  <span className="mt-1 block leading-5">{option.description}</span>
                </button>
              ))}
            </div>
          </fieldset>

          <label className="flex flex-col gap-1.5 text-[11px] font-semibold">
            Judul
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={120}
              placeholder={type === 'need' ? 'Contoh: Butuh desain logo untuk kedai kopi' : type === 'service' ? 'Contoh: Jasa desain identitas visual untuk UMKM' : 'Tulis judul yang jelas'}
              className="rounded-xl border border-input bg-card px-3 py-2 text-[12px] font-normal outline-none focus:ring-2 focus:ring-ring"
            />
          </label>

          <label className="flex flex-col gap-1.5 text-[11px] font-semibold">
            Deskripsi
            <textarea
              value={body}
              onChange={(event) => setBody(event.target.value)}
              maxLength={5000}
              rows={5}
              placeholder={type === 'need' ? 'Jelaskan kebutuhan, konteks usaha, dan hasil yang diharapkan.' : type === 'service' ? 'Jelaskan layanan, pengalaman, dan cara kerja sama.' : 'Tulis informasi atau promosi yang bermanfaat.'}
              className="resize-none rounded-xl border border-input bg-card px-3 py-2 text-[12px] font-normal outline-none focus:ring-2 focus:ring-ring"
            />
          </label>

          <div className="flex flex-col gap-1.5 text-[11px] font-semibold">
            <label htmlFor="post-category">Kategori layanan {requiresCategory ? '(wajib)' : '(opsional)'}</label>
            <select
              id="post-category"
              value={categoryId}
              onChange={(event) => setCategoryId(event.target.value)}
              disabled={categoriesLoading}
              className="rounded-xl border border-input bg-card px-3 py-2 text-[12px] font-normal outline-none focus:ring-2 focus:ring-ring disabled:opacity-60"
            >
              <option value="">{requiresCategory ? 'Pilih kategori layanan' : 'Tanpa kategori'}</option>
              {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
            </select>
            {categoriesLoading && <p className="text-xs font-normal text-muted-foreground">Memuat kategori layanan...</p>}
            {categoriesError && (
              <p role="alert" className="text-xs font-normal text-destructive">
                {categoriesError}{' '}
                <button type="button" onClick={() => setCategoriesAttempt((value) => value + 1)} className="inline-flex items-center gap-1 font-semibold underline">
                  <RefreshCw className="size-3" /> Coba lagi
                </button>
              </p>
            )}
            {!categoriesLoading && !categoriesError && categories.length === 0 && (
              <p role="status" className="text-xs font-normal text-muted-foreground">
                Belum ada kategori layanan aktif. Postingan Kebutuhan dan Layanan belum dapat dibuat.
              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5 text-[11px] font-semibold">
              Anggaran
              <input
                value={budget}
                onChange={(event) => setBudget(event.target.value)}
                maxLength={100}
                placeholder="Contoh: Rp1.000.000"
                className="rounded-xl border border-input bg-card px-3 py-2 text-[12px] font-normal outline-none focus:ring-2 focus:ring-ring"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-[11px] font-semibold">
              Batas waktu
              <input
                value={deadline}
                onChange={(event) => setDeadline(event.target.value)}
                maxLength={100}
                placeholder="Contoh: 30 hari"
                className="rounded-xl border border-input bg-card px-3 py-2 text-[12px] font-normal outline-none focus:ring-2 focus:ring-ring"
              />
            </label>
          </div>

          <label className="flex flex-col gap-1.5 text-[11px] font-semibold">
            Mode kerja
            <select
              value={modeValue}
              onChange={(event) => setModeValue(event.target.value as '' | PostMode)}
              className="rounded-xl border border-input bg-card px-3 py-2 text-[12px] font-normal outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="">Tidak ditentukan</option>
              {postModeOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
          </label>

          <label className="flex flex-col gap-1.5 text-[11px] font-semibold">
            Keahlian
            <textarea
              value={skillsText}
              onChange={(event) => setSkillsText(event.target.value)}
              rows={2}
              placeholder="Contoh: Logo, Branding, Copywriting"
              className="resize-none rounded-xl border border-input bg-card px-3 py-2 text-[12px] font-normal outline-none focus:ring-2 focus:ring-ring"
            />
            <span className="text-xs font-normal leading-5 text-muted-foreground">
              Pisahkan dengan koma. Tulis keahlian spesifik, bukan nama kategori. Nama kategori otomatis tidak dimasukkan sebagai keahlian.
            </span>
            {cleanedSkills.length > 0 && <span className="text-xs font-normal text-muted-foreground">{cleanedSkills.length} keahlian siap disimpan.</span>}
          </label>

          {error && <p role="alert" className="rounded-xl border border-destructive/30 bg-destructive/5 px-3 py-2.5 text-sm text-destructive">{error}</p>}

          <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
            <button type="button" onClick={onClose} disabled={saving} className="rounded-full border border-border px-4 py-2.5 text-[11px] font-semibold disabled:opacity-50">Batal</button>
            <button type="submit" disabled={submitDisabled} className="inline-flex items-center justify-center gap-2 rounded-full bg-foreground px-4 py-2.5 text-[11px] font-semibold text-background disabled:cursor-not-allowed disabled:opacity-60">
              {saving && <Loader2 className="size-4 animate-spin" />}
              {mode === 'edit' ? 'Simpan perubahan' : `Publikasikan ${postTypeText(type)}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
