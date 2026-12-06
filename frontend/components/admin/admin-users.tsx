'use client'

import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import { Loader2, Search, UserPlus, UsersRound, X } from 'lucide-react'
import { adminErrorMessage, createAdminUser, getAdminUsers, updateAdminUser, type AdminRole, type AdminUser } from '@/lib/admin-api'
import { AdminEmptyState, AdminField, AdminPageHeading, AdminStatus, buttonPrimaryClassName, buttonSecondaryClassName, inputClassName } from '@/components/admin/admin-primitives'

type UserForm = { name: string; email: string; password: string; role: 'umkm' | 'freelancer' }

const blankUser: UserForm = { name: '', email: '', password: '', role: 'umkm' }
const roleLabels: Record<AdminRole, string> = { admin: 'Admin', umkm: 'UMKM', freelancer: 'Freelancer' }

export function AdminUsers() {
  const [users, setUsers] = useState<AdminUser[]>([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState<AdminUser | null>(null)
  const [form, setForm] = useState<UserForm>(blankUser)
  const [formOpen, setFormOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [actionId, setActionId] = useState<number | null>(null)
  const [error, setError] = useState('')

  const loadUsers = useCallback(async () => {
    try {
      const result = await getAdminUsers()
      setUsers(result.users)
    } catch (caught) {
      setError(adminErrorMessage(caught))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { void loadUsers() }, [loadUsers])

  const visibleUsers = useMemo(() => users.filter((user) => `${user.name} ${user.email} ${roleLabels[user.role]}`.toLowerCase().includes(query.toLowerCase())), [users, query])

  function startCreate() {
    setEditing(null)
    setForm(blankUser)
    setError('')
    setFormOpen(true)
  }

  function startEdit(user: AdminUser) {
    if (user.role === 'admin') return
    setEditing(user)
    setForm({ name: user.name, email: user.email, password: '', role: user.role })
    setError('')
    setFormOpen(true)
  }

  async function saveUser(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSaving(true)

    try {
      if (editing) {
        const result = await updateAdminUser(editing.id, { name: form.name.trim(), email: form.email.trim() })
        setUsers((current) => current.map((user) => user.id === editing.id ? result.user : user))
      } else {
        const result = await createAdminUser({ name: form.name.trim(), email: form.email.trim(), password: form.password, role: form.role })
        setUsers((current) => [...current, result.user].sort((first, second) => first.name.localeCompare(second.name)))
      }

      setFormOpen(false)
      setEditing(null)
      setForm(blankUser)
    } catch (caught) {
      setError(adminErrorMessage(caught))
    } finally {
      setSaving(false)
    }
  }

  async function toggleStatus(user: AdminUser) {
    const nextStatus = user.status === 'active' ? 'inactive' : 'active'
    if (!window.confirm(`${nextStatus === 'inactive' ? 'Nonaktifkan' : 'Aktifkan kembali'} akun ${user.name}?`)) return

    setError('')
    setActionId(user.id)

    try {
      const result = await updateAdminUser(user.id, { status: nextStatus })
      setUsers((current) => current.map((item) => item.id === user.id ? result.user : item))
    } catch (caught) {
      setError(adminErrorMessage(caught))
    } finally {
      setActionId(null)
    }
  }

  return <div>
    <AdminPageHeading eyebrow="Pengelolaan akun" title="Akun pengguna" description="Kelola akun UMKM dan Freelancer. Role tidak dapat diubah setelah akun dibuat, dan akun admin dilindungi dari halaman ini." action={<button type="button" onClick={startCreate} className={buttonPrimaryClassName}><UserPlus className="size-4" />Tambah akun</button>} />

    {error && <p role="alert" className="mt-5 rounded-lg border border-destructive/20 bg-destructive/5 px-4 py-3 text-[12px] text-destructive">{error}</p>}

    <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
      <label className="relative block w-full sm:max-w-sm"><span className="sr-only">Cari akun pengguna</span><Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari nama, email, atau role" className={`${inputClassName} pl-10`} /></label>
      <p className="text-[12px] text-muted-foreground">{visibleUsers.length} dari {users.length} akun</p>
    </div>

    {formOpen && <section className="mt-4 rounded-2xl border border-primary/20 bg-card p-5 sm:p-6" aria-labelledby="account-form-title">
      <div className="flex items-start justify-between gap-4"><div><p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-primary">Form akun</p><h2 id="account-form-title" className="mt-1 font-serif text-[22px] font-semibold tracking-[-0.02em]">{editing ? 'Ubah akun' : 'Tambah akun'}</h2></div><button type="button" onClick={() => setFormOpen(false)} className={buttonSecondaryClassName} aria-label="Tutup formulir"><X className="size-4" /></button></div>
      <form onSubmit={saveUser} className="mt-5 flex flex-col gap-4">
        <div className="grid gap-4 sm:grid-cols-2"><AdminField label="Nama"><input required maxLength={100} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className={inputClassName} placeholder="Nama pengguna" /></AdminField><AdminField label="Email"><input required type="email" maxLength={255} value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className={inputClassName} placeholder="nama@email.com" /></AdminField></div>
        <div className="grid gap-4 sm:grid-cols-2">
          <AdminField label="Role">{editing ? <input value={roleLabels[form.role]} disabled className={`${inputClassName} opacity-70`} /> : <select value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value as UserForm['role'] })} className={inputClassName}><option value="umkm">UMKM</option><option value="freelancer">Freelancer</option></select>}</AdminField>
          {!editing && <AdminField label="Password" hint="Minimal 8 karakter."><input required type="password" minLength={8} autoComplete="new-password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} className={inputClassName} placeholder="Password awal" /></AdminField>}
        </div>
        <div className="flex flex-wrap gap-2"><button type="submit" disabled={saving} className={buttonPrimaryClassName}>{saving ? <Loader2 className="size-4 animate-spin" /> : null}{saving ? 'Menyimpan…' : editing ? 'Simpan perubahan' : 'Tambah akun'}</button><button type="button" onClick={() => setFormOpen(false)} className={buttonSecondaryClassName}>Batal</button></div>
      </form>
    </section>}

    <section className="mt-5 overflow-hidden rounded-2xl border border-border bg-card" aria-label="Daftar akun">
      {loading ? <div role="status" className="flex items-center gap-2 p-6 text-[12px] text-muted-foreground"><Loader2 className="size-4 animate-spin" />Memuat akun…</div> : visibleUsers.length === 0 ? <div className="p-4 sm:p-6"><AdminEmptyState icon={UsersRound} title="Tidak ada akun ditemukan" description={query ? 'Coba ubah kata pencarian.' : 'Tambahkan akun UMKM atau Freelancer untuk memulai.'} /></div> : <div className="overflow-x-auto"><table className="w-full min-w-[760px] border-collapse text-left text-[12px]"><thead className="bg-muted/60 text-muted-foreground"><tr><th scope="col" className="px-4 py-2.5 font-medium">Akun</th><th scope="col" className="px-4 py-2.5 font-medium">Role</th><th scope="col" className="px-4 py-2.5 font-medium">Status</th><th scope="col" className="px-4 py-2.5 text-right font-medium">Tindakan</th></tr></thead><tbody className="divide-y divide-border">{visibleUsers.map((user) => <tr key={user.id} className="align-middle"><td className="px-4 py-3"><p className="font-semibold">{user.name}</p><p className="mt-1 text-[12px] text-muted-foreground">{user.email}</p></td><td className="px-4 py-3"><AdminStatus>{roleLabels[user.role]}</AdminStatus></td><td className="px-4 py-3"><AdminStatus tone={user.status === 'active' ? 'good' : 'warning'}>{user.status === 'active' ? 'Aktif' : 'Nonaktif'}</AdminStatus></td><td className="px-4 py-3"><div className="flex justify-end gap-2">{user.role === 'admin' ? <span className="text-[10px] font-medium text-muted-foreground">Dilindungi</span> : <><button type="button" onClick={() => startEdit(user)} className={buttonSecondaryClassName}>Edit</button><button type="button" onClick={() => toggleStatus(user)} disabled={actionId === user.id} className={buttonSecondaryClassName}>{actionId === user.id ? <Loader2 className="size-4 animate-spin" /> : null}{user.status === 'active' ? 'Nonaktifkan' : 'Aktifkan'}</button></>}</div></td></tr>)}</tbody></table></div>}
    </section>
    <p className="mt-4 text-[12px] leading-6 text-muted-foreground">Akun admin tidak dapat dibuat, diubah, atau dihapus dari halaman ini. Menonaktifkan akun akan mencabut token akses aktifnya.</p>
  </div>
}
