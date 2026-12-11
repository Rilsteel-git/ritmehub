import type { ReactNode } from 'react'

/** Line icons used across the workspace (24×24, stroke = currentColor). */
export const ICONS = {
  home: 'm3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z',
  activity: 'M3 12h4l3-8 4 16 3-8h4',
  history: 'M3 4v6h6M3.5 10a9 9 0 1 1 1.2 8M12 7v5l3 2',
  calendar: 'M3 8a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3ZM16 3v4M8 3v4M3 11h18M8 15h2M14 15h2',
  spark: 'm12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5Z',
  settings:
    'm10 3-.7 3-2.7 1-2.5-1-2 3 2 2v3l-2 2 2 3 2.5-1 2.7 1 .7 3h4l.7-3 2.7-1 2.5 1 2-3-2-2v-3l2-2-2-3-2.5 1-2.7-1L14 3ZM9 12.5a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
  sync: 'M20 7v5h-5M4 17v-5h5M19 11a7 7 0 0 0-12-5L4 9M5 13a7 7 0 0 0 12 5l3-3',
  moon: 'M20 14a8 8 0 0 1-10-10 9 9 0 1 0 10 10Z',
  heart: 'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z',
  check: 'm5 12 4 4L19 6',
  clock: 'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M12 7v5l3 2',
  info: 'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M12 11v6M12 7h.01',
  layers: 'm12 3 10 5-10 5L2 8ZM2 12l10 5 10-5M2 16l10 5 10-5',
  route: 'M4 5a2 2 0 1 0 4 0 2 2 0 1 0-4 0M16 19a2 2 0 1 0 4 0 2 2 0 1 0-4 0M8 5h6a4 4 0 0 1 0 8H9a3 3 0 0 0 0 6h7',
  logout: 'M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l-5-5 5-5M5 12h11',
  menu: 'M4 7h16M4 12h16M4 17h16',
  close: 'M6 6l12 12M18 6 6 18',
  chevron: 'm6 9 6 6 6-6',
  run: 'M14.2 4.2a1.7 1.7 0 1 0 3.4 0 1.7 1.7 0 1 0-3.4 0M15 8.4l-3.2 4.2 3.4 2.6-1 5M13.6 9.3 9.4 9l-2.2 2.6M15 8.4l3.4 2.5 2.2-.7M11.8 12.6 8.6 15.4l-3.2-.6',
  walk: 'M12 4.2a1.7 1.7 0 1 0 3.4 0 1.7 1.7 0 1 0-3.4 0M13.7 8.2l-.9 5 2.6 3 .8 4.3M12.8 13.2 10 16l-.8 4M13.7 8.2l3.2 2.8M13.5 9l-3.3 1.6-.7 3',
  ride: 'M2.8 16.6a3.4 3.4 0 1 0 6.8 0 3.4 3.4 0 1 0-6.8 0M14.4 16.6a3.4 3.4 0 1 0 6.8 0 3.4 3.4 0 1 0-6.8 0M6.2 16.6 9.6 9h5.2l3 7.6M9.6 9 12 16.6h.4l2.4-7.6M14.8 9h2.4M8.6 9H7',
  swim: 'M14.6 6a1.7 1.7 0 1 0 3.4 0 1.7 1.7 0 1 0-3.4 0M5 12.2l5.2-1.8 3.4 1.2 1.8-3.2M3 16.2c1.5 1.2 3 1.2 4.5 0s3-1.2 4.5 0 3 1.2 4.5 0 3-1.2 4.5 0M3 20c1.5 1.2 3 1.2 4.5 0s3-1.2 4.5 0 3 1.2 4.5 0 3-1.2 4.5 0',
} as const

export type IconName = keyof typeof ICONS

export function Icon({ name, className = 'size-[18px]' }: { name: IconName; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <path d={ICONS[name]} />
    </svg>
  )
}

type Variant = 'primary' | 'secondary' | 'accent' | 'ghost'

const BUTTON: Record<Variant, string> = {
  primary: 'bg-ws-primary text-ws-primary-text hover:bg-[#285351]',
  secondary: 'border-ws-border bg-ws-surface text-ws-text hover:border-[#a4b9b1] hover:bg-ws-surface-subtle',
  accent: 'bg-ws-accent text-ws-accent-text hover:bg-[#ff7a50]',
  ghost: 'text-ws-green hover:bg-ws-surface-subtle',
}

/** Class list for buttons and button-styled links. */
export function buttonClass(variant: Variant = 'primary', extra = '') {
  return `inline-flex min-h-11 items-center justify-center gap-2.5 rounded-xl border border-transparent px-[18px] py-3 text-[14px] leading-tight font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-55 ${BUTTON[variant]} ${extra}`
}

export const textLink = 'font-semibold text-ws-green underline underline-offset-4 hover:text-ws-text'

export function Eyebrow({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`mb-3 flex items-center gap-2 font-mono text-[11px] font-semibold tracking-[1.8px] text-ws-green uppercase ${className}`}
    >
      {children}
    </div>
  )
}

/** Page title block: eyebrow, heading, description and an optional action on the right. */
export function PageIntro({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string
  title: ReactNode
  description: ReactNode
  action?: ReactNode
}) {
  return (
    <section className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
      <div>
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1 className="font-heading text-[clamp(30px,3.4vw,46px)] leading-[1.05] font-extrabold tracking-[-0.045em]">
          {title}
        </h1>
        <p className="mt-3 max-w-[700px] text-[15px] text-ws-text-muted">{description}</p>
      </div>
      {action}
    </section>
  )
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <section
      className={`min-w-0 rounded-[20px] border border-ws-border bg-ws-surface p-5 shadow-card sm:p-[26px] ${className}`}
    >
      {children}
    </section>
  )
}

export function CardHead({ title, kicker, aside }: { title: ReactNode; kicker?: ReactNode; aside?: ReactNode }) {
  return (
    <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2 className="font-heading text-[20px] font-extrabold tracking-[-0.03em]">{title}</h2>
        {kicker && <p className="mt-1 text-[12px] text-ws-text-muted">{kicker}</p>}
      </div>
      {aside}
    </div>
  )
}

type Tone = 'success' | 'warning' | 'error' | 'neutral' | 'outline'

const PILL: Record<Tone, string> = {
  success: 'bg-ws-success-background text-ws-success-text',
  warning: 'bg-ws-warning-background text-ws-warning-text',
  error: 'bg-ws-error-background text-ws-error',
  neutral: 'bg-ws-surface-subtle text-ws-text-muted',
  outline: 'border border-ws-border text-ws-text-muted',
}

export function Pill({ tone = 'success', children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] leading-normal font-semibold ${PILL[tone]}`}
    >
      {children}
    </span>
  )
}

/** Small mono label, e.g. DEMO. */
export function Badge({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-md border border-ws-border bg-ws-surface-subtle px-2 py-1 font-mono text-[10px] font-medium tracking-[0.8px] text-ws-text-muted ${className}`}
    >
      {children}
    </span>
  )
}

export const NOTICE = {
  success: 'border-[#bfdccb] bg-ws-success-background text-ws-success-text',
  warning: 'border-[#efdfbd] bg-ws-warning-background text-ws-warning-text',
  info: 'border-ws-border bg-ws-surface-subtle text-ws-text-muted',
  error: 'border-[#efc9c9] bg-ws-error-background text-ws-error',
}

export function Notice({ tone = 'warning', children }: { tone?: keyof typeof NOTICE; children: ReactNode }) {
  return (
    <div className={`mb-6 rounded-xl border px-[18px] py-3.5 text-[13px] leading-relaxed ${NOTICE[tone]}`}>
      {children}
    </div>
  )
}

export function Note({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <p className={`mt-4 text-[12px] leading-relaxed text-ws-text-muted ${className}`}>{children}</p>
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="my-5 rounded-[14px] border border-dashed border-[#b7cbc0] bg-[#fafcfb] px-6 py-8 text-center text-[14px] text-ws-text-muted">
      <strong className="text-ws-text">{title}</strong>
      {children && <p className="mx-auto mt-2.5 max-w-[540px] text-[13px]">{children}</p>}
    </div>
  )
}

export function MetricCard({
  label,
  value,
  unit,
  icon,
  note,
}: {
  label: string
  value: ReactNode
  unit?: string
  icon?: IconName
  note?: ReactNode
}) {
  return (
    <div className="min-w-0 rounded-[20px] border border-ws-border bg-ws-surface px-[22px] py-5 shadow-card">
      <div className="flex items-center justify-between gap-3 text-[13px] text-ws-text-muted">
        {label}
        {icon && (
          <span className="grid size-8 place-items-center rounded-[9px] border border-ws-border text-ws-text">
            <Icon name={icon} className="size-4" />
          </span>
        )}
      </div>
      <div className="my-3 font-heading text-[clamp(24px,2.2vw,31px)] leading-tight font-extrabold tracking-[-1px] tabular-nums">
        {value}
        {unit && <small className="ml-1 font-body text-[13px] font-medium tracking-normal">{unit}</small>}
      </div>
      {note && <div className="text-[12px] text-ws-text-muted">{note}</div>}
    </div>
  )
}

export const metricsGrid = 'mt-6 mb-7 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4'
export const twoCols = 'grid gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]'

/** Table styles shared by split, history and activity tables. */
export const table = {
  wrap: 'mt-5 overflow-x-auto rounded-[14px] border border-ws-border',
  table: 'w-full min-w-[560px] border-collapse text-left text-[13px]',
  caption: 'caption-bottom px-4 py-3 text-left text-[12px] text-ws-text-muted',
  th: 'bg-[#f8faf8] px-4 py-3 text-[11px] font-medium tracking-[0.4px] text-ws-text-muted uppercase',
  td: 'border-t border-ws-border px-4 py-3 tabular-nums',
}

export function Field({
  label,
  htmlFor,
  children,
  hint,
}: {
  label: string
  htmlFor: string
  children: ReactNode
  hint?: string
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-[13px] font-semibold">
        {label}
      </label>
      {children}
      {hint && <small className="text-[12px] text-ws-text-muted">{hint}</small>}
    </div>
  )
}

export const inputClass =
  'min-h-11 w-full rounded-xl border border-ws-border bg-ws-surface px-3.5 text-[14px] text-ws-text aria-invalid:border-ws-error disabled:bg-ws-surface-subtle disabled:text-ws-text-muted'
