import { postTypeClass, postTypeLabels, type PostType } from '@/lib/post-api'

export function PostTypeBadge({ type }: { type: PostType }) {
  return (
    <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold tracking-[0.12em] ${postTypeClass[type]}`}>
      {postTypeLabels[type]}
    </span>
  )
}
