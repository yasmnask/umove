'use client'

import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Layers3, Loader2, Plus, Tag, Trash2, X } from 'lucide-react'
import { adminErrorMessage, createAdminCategory, deleteAdminCategory, getAdminCategories, updateAdminCategory, type AdminServiceCategory } from '@/lib/admin-api'
import { AdminEmptyState, AdminField, AdminPageHeading, AdminStatus, buttonDangerClassName, buttonPrimaryClassName, buttonSecondaryClassName, inputClassName } from '@/components/admin/admin-primitives'

export function AdminCategories() {
  const [categories, setCategories] = useState<AdminServiceCategory[]>([])
  const [loading, setLoading] = useState(true)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<AdminServiceCategory | null>(null)
  const [name, setName] = useState('')
  const [saving, setSaving] = useState(false)
  const [actionId, setActionId] = useState<number | null>(null)
  const [error, setError] = useState('')

  const loadCategories = useCallback(async () => {
    try {
      const result = await getAdminCategories()
      setCategories(result.categories)
    } catch (caught) {
      setError(adminErrorMessage(caught))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { void loadCategories() }, [loadCategories])

  function startCreate() {
    setEditing(null)
    setName('')
    setError('')
    setFormOpen(true)
  }

  function startEdit(category: AdminServiceCategory) {
    setEditing(category)
    setName(category.name)
    setError('')
    setFormOpen(true)
  }

  async function saveCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const cleanName = name.trim()
    if (!cleanName) {
      setError('Nama kategori wajib diisi.')
      return
    }

    setError('')
    setSaving(true)

    try {
      if (editing) {
        const result = await updateAdminCategory(editing.id, { name: cleanName })
        setCategories((current) => current.map((category) => category.id === editing.id ? result.category : category))
      } else {
        const result = await createAdminCategory({ name: cleanName })
        setCategories((current) => [...current, result.category])
      }

      setFormOpen(false)
      setEditing(null)
      setName('')
    } catch (caught) {
      setError(adminErrorMessage(caught))
    } finally {
      setSaving(false)
    }
  }

  async function toggleCategory(category: AdminServiceCategory) {
    const nextActive = !category.active
    if (!window.confirm(`${nextActive ? 'Aktifkan' : 'Nonaktifkan'} kategori “${category.name}”?`)) return

    setError('')
    setActionId(category.id)

    try {
      const result = await updateAdminCategory(category.id, { name: category.name, active: nextActive })
      setCategories((current) => current.map((item) => item.id === category.id ? result.category : item))
    } catch (caught) {
      setError(adminErrorMessage(caught))
    } finally {
      setActionId(null)
    }
  }

  async function removeCategory(category: AdminServiceCategory) {
    if (!window.confirm(`Hapus kategori “${category.name}”?`)) return

    setError('')
    setActionId(category.id)

    try {
      await deleteAdminCategory(category.id)
      setCategories((current) => current.filter((item) => item.id !== category.id))
    } catch (caught) {
      setError(adminErrorMessage(caught))
    } finally {
      setActionId(null)
    }
  }

  const activeCount = categories.filter((category) => category.active).length

  return <div>
    <AdminPageHeading eyebrow="Pengelolaan layanan" title="Kategori layanan" description="Kelola daftar kategori profesional untuk posting layanan dan kebutuhan UMKM." action={<button type="button" onClick={startCreate} className={buttonPrimaryClassName}><Plus className="size-4" />Tambah kategori</button>} />
    {error && <p role="alert" className="mt-5 rounded-lg border border-destructive/20 bg-destructive/5 px-4 py-3 text-[12px] text-destructive">{error}</p>}
    {formOpen && <section className="mt-6 rounded-2xl border border-primary/20 bg-card p-5 sm:p-6" aria-labelledby="category-form-heading"><div className="flex items-start justify-between gap-4"><div><p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-primary">Form kategori</p><h2 id="category-form-heading" className="mt-1 font-serif text-[22px] font-semibold tracking-[-0.02em]">{editing ? 'Edit kategori' : 'Kategori baru'}</h2></div><button type="button" onClick={() => setFormOpen(false)} className={buttonSecondaryClassName} aria-label="Tutup formulir"><X className="size-4" /></button></div><form onSubmit={saveCategory} className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-end"><div className="flex-1"><AdminField label="Nama kategori"><input required autoFocus maxLength={80} value={name} onChange={(event) => setName(event.target.value)} className={inputClassName} placeholder="Contoh: Produksi & Rantai Pasok" /></AdminField></div><div className="flex gap-2"><button type="submit" disabled={saving} className={buttonPrimaryClassName}>{saving ? <Loader2 className="size-4 animate-spin" /> : null}{saving ? 'Menyimpan…' : 'Simpan kategori'}</button><button type="button" onClick={() => { setFormOpen(false); setError('') }} className={buttonSecondaryClassName}>Batal</button></div></form></section>}

    <section className="mt-7" aria-label="Daftar kategori"><div className="mb-4 flex items-end justify-between gap-3"><div><p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-primary">Katalog layanan</p><h2 className="mt-1 font-serif text-[22px] font-semibold tracking-[-0.02em]">Kategori yang tersedia</h2></div><p className="text-[12px] text-muted-foreground">{activeCount} aktif dari {categories.length}</p></div>
      {loading ? <div role="status" className="flex items-center gap-2 rounded-2xl border border-border bg-card p-6 text-[12px] text-muted-foreground"><Loader2 className="size-4 animate-spin" />Memuat kategori…</div> : categories.length === 0 ? <AdminEmptyState icon={Tag} title="Belum ada kategori" description="Tambahkan kategori layanan yang akan digunakan platform." action={<button type="button" onClick={startCreate} className={buttonPrimaryClassName}><Plus className="size-4" />Tambah kategori</button>} /> : <div className="overflow-hidden rounded-2xl border border-border bg-card"><div className="overflow-x-auto"><table className="w-full min-w-[680px] border-collapse text-left text-[12px]"><thead className="bg-muted/60 text-muted-foreground"><tr><th scope="col" className="px-4 py-2.5 font-medium">Nama kategori</th><th scope="col" className="px-4 py-2.5 font-medium">Penggunaan</th><th scope="col" className="px-4 py-2.5 font-medium">Status</th><th scope="col" className="px-4 py-2.5 text-right font-medium">Tindakan</th></tr></thead><tbody className="divide-y divide-border">{categories.map((category) => <tr key={category.id}><td className="px-4 py-3"><p className="font-semibold">{category.name}</p><p className="mt-1 text-[10px] text-muted-foreground">{category.slug}</p></td><td className="px-4 py-3 text-muted-foreground">{category.usage.professional_services} layanan · {category.usage.posts} posting</td><td className="px-4 py-3"><AdminStatus tone={category.active ? 'good' : 'warning'}>{category.active ? 'Aktif' : 'Nonaktif'}</AdminStatus></td><td className="px-4 py-3"><div className="flex justify-end gap-2"><button type="button" onClick={() => startEdit(category)} className={buttonSecondaryClassName}>Edit</button><button type="button" onClick={() => toggleCategory(category)} disabled={actionId === category.id} className={buttonSecondaryClassName}>{actionId === category.id ? <Loader2 className="size-4 animate-spin" /> : null}{category.active ? 'Nonaktifkan' : 'Aktifkan'}</button><button type="button" onClick={() => removeCategory(category)} disabled={actionId === category.id} className={buttonDangerClassName}><Trash2 className="size-4" />Hapus</button></div></td></tr>)}</tbody></table></div></div>}
    </section>
    <div className="mt-5 flex items-start gap-3 rounded-xl border border-border bg-card p-4"><Layers3 className="mt-0.5 size-4 shrink-0 text-primary" /><p className="text-[12px] leading-6 text-muted-foreground">Kategori yang masih dipakai layanan, posting, permintaan kolaborasi, pemetaan, atau aturan rekomendasi tidak dapat dihapus. Nonaktifkan kategori tersebut jika sudah tidak ingin ditampilkan.</p></div>
  </div>
}
