'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, ArrowRight, Loader2, MapPin, Pencil, RefreshCw, Trash2 } from 'lucide-react'
import { PostFormModal } from '@/components/post-form-modal'
import { PostTypeBadge } from '@/components/post-type-badge'
import { ApiError } from '@/lib/api'
import { userInitials } from '@/lib/auth'
import {
  deletePost,
  getPost,
  postAuthorProfileHref,
  postErrorMessage,
  postModeLabels,
  type Post,
} from '@/lib/post-api'

export function PostDetail({ postId }: { postId: string }) {
  const router = useRouter()
  const [post, setPost] = useState<Post | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notFound, setNotFound] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [editOpen, setEditOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    setNotFound(false)

    getPost(postId)
      .then((result) => { if (active) setPost(result.post) })
      .catch((caught) => {
        if (!active) return
        setError(postErrorMessage(caught))
        setNotFound(caught instanceof ApiError && caught.status === 404)
      })
      .finally(() => { if (active) setLoading(false) })

    return () => { active = false }
  }, [postId, attempt])

  async function handleDelete() {
    if (!post) return
    if (!window.confirm('Hapus postingan ini? Tindakan ini tidak dapat dibatalkan.')) return

    setDeleting(true)
    setDeleteError('')

    try {
      await deletePost(post.id)
      router.push('/discover')
      router.refresh()
    } catch (caught) {
      setDeleteError(postErrorMessage(caught))
    } finally {
      setDeleting(false)
    }
  }

  return (
    <main className="min-h-screen bg-muted/35 px-5 py-6 sm:px-8 sm:py-10">
      <div className="mx-auto max-w-4xl">
        <Link href="/discover" className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-4" /> Kembali ke Temukan
        </Link>

        {loading ? (
          <div className="mt-8 rounded-3xl border border-border bg-background p-8" role="status">
            <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin" /> Memuat postingan...
            </span>
          </div>
        ) : notFound ? (
          <section className="mt-8 rounded-3xl border border-border bg-background p-8">
            <h1 className="font-serif text-3xl font-semibold">Postingan tidak ditemukan</h1>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">Postingan ini mungkin sudah dihapus atau tidak lagi tersedia.</p>
            <Link href="/discover" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary">
              Jelajahi feed <ArrowRight className="size-4" />
            </Link>
          </section>
        ) : error ? (
          <section className="mt-8 rounded-3xl border border-border bg-background p-8">
            <h1 className="font-serif text-3xl font-semibold">Postingan belum dapat dimuat</h1>
            <p role="alert" className="mt-3 text-sm leading-6 text-muted-foreground">{error}</p>
            <button type="button" onClick={() => setAttempt((value) => value + 1)} className="mt-6 inline-flex items-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-semibold">
              <RefreshCw className="size-4" /> Coba lagi
            </button>
          </section>
        ) : post ? (
          <>
            <article className="mt-6 rounded-3xl border border-border bg-background p-6 sm:p-8">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex items-start gap-3">
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-secondary font-serif text-lg font-semibold text-primary">
                    {userInitials(post.author.name)}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      {postAuthorProfileHref(post.author) ? (
                        <Link href={postAuthorProfileHref(post.author) ?? '#'} className="font-semibold hover:text-primary">{post.author.name}</Link>
                      ) : (
                        <span className="font-semibold">{post.author.name}</span>
                      )}
                      <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] text-muted-foreground">
                        {post.author.role === 'freelancer' ? 'Freelancer' : 'UMKM'}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {post.author.headline || 'Pelaku usaha'}
                      {post.author.location ? ` · ${post.author.location}` : ''}
                      {post.created_at ? ` · ${formatDate(post.created_at)}` : ''}
                    </p>
                  </div>
                </div>

                {post.can_manage && (
                  <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={() => setEditOpen(true)} className="inline-flex items-center gap-2 rounded-xl border border-border px-3 py-2 text-xs font-semibold">
                      <Pencil className="size-3.5" /> Edit
                    </button>
                    <button type="button" onClick={handleDelete} disabled={deleting} className="inline-flex items-center gap-2 rounded-xl border border-destructive/30 px-3 py-2 text-xs font-semibold text-destructive disabled:opacity-60">
                      {deleting ? <Loader2 className="size-3.5 animate-spin" /> : <Trash2 className="size-3.5" />}
                      {deleting ? 'Menghapus...' : 'Hapus'}
                    </button>
                  </div>
                )}
              </div>

              <div className="mt-7">
                <PostTypeBadge type={post.type} />
                <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight">{post.title}</h1>
                <p className="mt-4 whitespace-pre-line text-sm leading-7 text-muted-foreground">{post.body}</p>
              </div>

              <div className="mt-6 flex flex-wrap gap-2">
                {post.category && <span className="rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold text-primary">{post.category}</span>}
                {post.skills.map((skill) => <span key={skill} className="rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">{skill}</span>)}
                {post.budget && <span className="rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">Anggaran: {post.budget}</span>}
                {post.deadline && <span className="rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">Batas waktu: {post.deadline}</span>}
                {post.mode && <span className="rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">{postModeLabels[post.mode]}</span>}
              </div>

              {deleteError && <p role="alert" className="mt-5 rounded-xl border border-destructive/30 bg-destructive/5 px-3 py-2.5 text-sm text-destructive">{deleteError}</p>}

              <div className="mt-8 flex flex-col gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
                <p className="flex items-center gap-2 text-xs text-muted-foreground">
                  <MapPin className="size-3.5" />
                  Ingin berkolaborasi? Mulai dari profil pemilik postingan.
                </p>
                {postAuthorProfileHref(post.author) && (
                  <Link href={postAuthorProfileHref(post.author) ?? '#'} className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground">
                    Lihat Profil <ArrowRight className="size-4" />
                  </Link>
                )}
              </div>
            </article>

            <PostFormModal
              open={editOpen}
              mode="edit"
              post={post}
              onClose={() => setEditOpen(false)}
              onSaved={(updated) => setPost(updated)}
            />
          </>
        ) : null}
      </div>
    </main>
  )
}

function formatDate(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' }).format(date)
}
