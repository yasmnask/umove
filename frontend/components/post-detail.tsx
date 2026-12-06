'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, ArrowRight, Loader2, MapPin, Pencil, RefreshCw, Trash2 } from 'lucide-react'
import { PostFormModal } from '@/components/post-form-modal'
import { PostTypeBadge } from '@/components/post-type-badge'
import { UMoveShell } from '@/components/umove-shell'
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
    <UMoveShell>
      <section className="min-h-0 px-5 py-6 sm:px-7 lg:px-9 lg:py-7">
        <div className="mx-auto max-w-[1080px]">
          <Link href="/discover" className="inline-flex items-center gap-2 text-[11px] font-medium text-muted-foreground hover:text-foreground">
            <ArrowLeft className="size-3.5" /> Kembali ke Temukan
          </Link>

          {loading ? (
            <div className="mt-5 rounded-2xl border border-border bg-card p-6" role="status">
              <span className="inline-flex items-center gap-2 text-[12px] text-muted-foreground">
                <Loader2 className="size-4 animate-spin" /> Memuat postingan...
              </span>
            </div>
          ) : notFound ? (
            <section className="mt-5 rounded-2xl border border-border bg-card p-6">
              <h1 className="font-serif text-[24px] font-bold tracking-[-0.03em]">Postingan tidak ditemukan</h1>
              <p className="mt-2 text-[12px] leading-5 text-muted-foreground">Postingan ini mungkin sudah dihapus atau tidak lagi tersedia.</p>
              <Link href="/discover" className="mt-4 inline-flex items-center gap-2 text-[11px] font-semibold text-primary">
                Jelajahi feed <ArrowRight className="size-3.5" />
              </Link>
            </section>
          ) : error ? (
            <section className="mt-5 rounded-2xl border border-border bg-card p-6">
              <h1 className="font-serif text-[24px] font-bold tracking-[-0.03em]">Postingan belum dapat dimuat</h1>
              <p role="alert" className="mt-2 text-[12px] leading-5 text-muted-foreground">{error}</p>
              <button type="button" onClick={() => setAttempt((value) => value + 1)} className="mt-4 inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-[11px] font-semibold">
                <RefreshCw className="size-3.5" /> Coba lagi
              </button>
            </section>
          ) : post ? (
            <>
              <article className="mt-4 rounded-2xl border border-border bg-card p-4 sm:p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex items-start gap-3">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-secondary font-serif text-base font-semibold text-primary">
                      {userInitials(post.author.name)}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        {postAuthorProfileHref(post.author) ? (
                          <Link href={postAuthorProfileHref(post.author) ?? '#'} className="text-[12px] font-semibold hover:text-primary">{post.author.name}</Link>
                        ) : (
                          <span className="text-[12px] font-semibold">{post.author.name}</span>
                        )}
                        <span className="rounded-full bg-muted px-2 py-0.5 text-[9px] text-muted-foreground">
                          {post.author.role === 'freelancer' ? 'Freelancer' : 'UMKM'}
                        </span>
                      </div>
                      <p className="mt-1 text-[10px] text-muted-foreground">
                        {post.author.headline || 'Pelaku usaha'}
                        {post.author.location ? ` · ${post.author.location}` : ''}
                        {post.created_at ? ` · ${formatDate(post.created_at)}` : ''}
                      </p>
                    </div>
                  </div>

                  {post.can_manage && (
                    <div className="flex flex-wrap gap-2">
                      <button type="button" onClick={() => setEditOpen(true)} className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-1.5 text-[10px] font-semibold">
                        <Pencil className="size-3" /> Edit
                      </button>
                      <button type="button" onClick={handleDelete} disabled={deleting} className="inline-flex items-center gap-2 rounded-full border border-destructive/30 px-3 py-1.5 text-[10px] font-semibold text-destructive disabled:opacity-60">
                        {deleting ? <Loader2 className="size-3 animate-spin" /> : <Trash2 className="size-3" />}
                        {deleting ? 'Menghapus...' : 'Hapus'}
                      </button>
                    </div>
                  )}
                </div>

                <div className="mt-5">
                  <PostTypeBadge type={post.type} />
                  <h1 className="mt-2.5 font-serif text-[26px] font-bold tracking-[-0.03em]">{post.title}</h1>
                  <p className="mt-3 whitespace-pre-line text-[12px] leading-6 text-muted-foreground">{post.body}</p>
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {post.category && <span className="rounded-full bg-secondary px-2.5 py-1 text-[10px] font-semibold text-primary">{post.category}</span>}
                  {post.skills.map((skill) => <span key={skill} className="rounded-full bg-muted px-2.5 py-1 text-[10px] text-muted-foreground">{skill}</span>)}
                  {post.budget && <span className="rounded-full bg-muted px-2.5 py-1 text-[10px] text-muted-foreground">Anggaran: {post.budget}</span>}
                  {post.deadline && <span className="rounded-full bg-muted px-2.5 py-1 text-[10px] text-muted-foreground">Batas waktu: {post.deadline}</span>}
                  {post.mode && <span className="rounded-full bg-muted px-2.5 py-1 text-[10px] text-muted-foreground">{postModeLabels[post.mode]}</span>}
                </div>

                {deleteError && <p role="alert" className="mt-4 rounded-xl border border-destructive/30 bg-destructive/5 px-3 py-2 text-[11px] text-destructive">{deleteError}</p>}

                <div className="mt-5 flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="flex items-center gap-2 text-[10px] text-muted-foreground">
                    <MapPin className="size-3" />
                    Ingin berkolaborasi? Mulai dari profil pemilik postingan.
                  </p>
                  {postAuthorProfileHref(post.author) && (
                    <Link href={postAuthorProfileHref(post.author) ?? '#'} className="inline-flex items-center justify-center gap-2 rounded-full bg-foreground px-4 py-2 text-[11px] font-semibold text-background">
                      Lihat Profil <ArrowRight className="size-3.5" />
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
      </section>
    </UMoveShell>
  )
}

function formatDate(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' }).format(date)
}
