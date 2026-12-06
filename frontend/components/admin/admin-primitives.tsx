import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'

export function AdminPageHeading({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: ReactNode }) {
  return <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end"><div><p className="text-sm font-semibold uppercase tracking-[0.14em] text-primary">{eyebrow}</p><h1 className="mt-2 font-serif text-4xl font-semibold tracking-[-0.045em] sm:text-5xl">{title}</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">{description}</p></div>{action}</div>
}

export function AdminStatus({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'good' | 'warning' }) {
  const styles = tone === 'good'
    ? 'border-primary/20 bg-accent/70 text-foreground'
    : tone === 'warning'
      ? 'border-destructive/20 bg-destructive/5 text-destructive'
      : 'border-border bg-secondary text-secondary-foreground'
  return <span className={`inline-flex w-fit items-center rounded-full border px-3 py-1 text-sm font-medium ${styles}`}>{children}</span>
}

export function AdminEmptyState({ icon: Icon, title, description, action }: { icon: LucideIcon; title: string; description: string; action?: ReactNode }) {
  return <div className="flex flex-col items-center rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center"><span className="flex size-12 items-center justify-center rounded-2xl bg-secondary text-primary"><Icon className="size-5" aria-hidden="true" /></span><h2 className="mt-4 font-serif text-xl font-semibold">{title}</h2><p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">{description}</p>{action && <div className="mt-5">{action}</div>}</div>
}

export function AdminField({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return <label className="flex min-w-0 flex-col gap-2 text-sm font-medium">{label}{children}{hint && <span className="text-sm font-normal leading-5 text-muted-foreground">{hint}</span>}</label>
}

export const inputClassName = 'min-h-11 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-4 focus:ring-primary/10'
export const buttonPrimaryClassName = 'inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50'
export const buttonSecondaryClassName = 'inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-semibold text-foreground hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-50'
export const buttonDangerClassName = 'inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-destructive/20 bg-card px-3 py-2 text-sm font-medium text-destructive hover:bg-destructive/5'
