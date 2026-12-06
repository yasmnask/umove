import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'

export function AdminPageHeading({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: ReactNode }) {
  return <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end"><div><p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-primary">{eyebrow}</p><h1 className="mt-1.5 font-serif text-[30px] font-bold tracking-[-0.04em] sm:text-[34px]">{title}</h1><p className="mt-1.5 max-w-2xl text-[13px] leading-6 text-muted-foreground">{description}</p></div>{action}</div>
}

export function AdminStatus({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'good' | 'warning' }) {
  const styles = tone === 'good'
    ? 'border-primary/20 bg-secondary text-secondary-foreground'
    : tone === 'warning'
      ? 'border-destructive/20 bg-destructive/5 text-destructive'
      : 'border-border bg-muted text-muted-foreground'
  return <span className={`inline-flex w-fit items-center rounded-full border px-2.5 py-1 text-[10px] font-semibold ${styles}`}>{children}</span>
}

export function AdminEmptyState({ icon: Icon, title, description, action }: { icon: LucideIcon; title: string; description: string; action?: ReactNode }) {
  return <div className="flex flex-col items-center rounded-2xl border border-dashed border-border bg-card px-6 py-10 text-center"><span className="flex size-10 items-center justify-center rounded-xl bg-secondary text-primary"><Icon className="size-4" aria-hidden="true" /></span><h2 className="mt-3 font-serif text-[18px] font-semibold">{title}</h2><p className="mt-1.5 max-w-md text-[12px] leading-5 text-muted-foreground">{description}</p>{action && <div className="mt-4">{action}</div>}</div>
}

export function AdminField({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return <label className="flex min-w-0 flex-col gap-1.5 text-[11px] font-semibold">{label}{children}{hint && <span className="text-[10px] font-normal leading-5 text-muted-foreground">{hint}</span>}</label>
}

export const inputClassName = 'min-h-10 w-full rounded-xl border border-border bg-background px-3.5 py-2 text-[13px] text-foreground outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-4 focus:ring-primary/10'
export const buttonPrimaryClassName = 'inline-flex min-h-9 items-center justify-center gap-2 rounded-full bg-foreground px-4 py-2 text-[12px] font-semibold text-background shadow-sm hover:bg-foreground/90 disabled:cursor-not-allowed disabled:opacity-50'
export const buttonSecondaryClassName = 'inline-flex min-h-9 items-center justify-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-[12px] font-semibold text-foreground hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-50'
export const buttonDangerClassName = 'inline-flex min-h-9 items-center justify-center gap-2 rounded-full border border-destructive/20 bg-card px-3 py-2 text-[11px] font-medium text-destructive hover:bg-destructive/5'
