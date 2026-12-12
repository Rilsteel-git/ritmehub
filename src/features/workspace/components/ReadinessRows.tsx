import { COMPONENT_ORDER, type ComponentKey, type ReadinessScore } from '../readiness'
import { Icon, type IconName } from './ui'

type Scored = Extract<ReadinessScore, { band: unknown }>
type Tone = 'light' | 'dark'

const ICON: Record<ComponentKey, IconName> = {
  sleep: 'moon',
  hrv: 'activity',
  rhr: 'heart',
  battery: 'spark',
  stress: 'layers',
  load: 'route',
}

const TONE = {
  light: {
    tile: 'bg-ws-surface-subtle',
    chip: 'bg-white text-ws-green',
    label: 'text-ws-text',
    muted: 'text-ws-text-muted',
    track: 'bg-white',
    good: 'bg-ws-green',
    mid: 'bg-[#d6a23c]',
    low: 'bg-ws-accent',
    gapTile: 'border border-dashed border-ws-border',
    gapChip: 'bg-ws-surface-subtle text-ws-text-muted',
    unit: 'text-ws-text-muted',
  },
  dark: {
    tile: 'bg-white/[.06]',
    chip: 'bg-white/10 text-[#9cc4b1]',
    label: 'text-white',
    muted: 'text-white/55',
    track: 'bg-white/10',
    good: 'bg-[#9cc4b1]',
    mid: 'bg-[#e6b84f]',
    low: 'bg-ws-accent',
    gapTile: 'border border-dashed border-white/15',
    gapChip: 'bg-white/[.06] text-white/40',
    unit: 'text-white/45',
  },
} as const

/**
 * Every part of the readiness estimate in a fixed order. A part that could be computed shows its figure on Garmin's
 * 0 to 100 scale with a bar; one that could not stays in the list, dashed, with the reason, so it is clear what is
 * missing and why instead of the row quietly disappearing.
 */
export default function ReadinessRows({
  ready,
  tone,
  columns = 1,
}: {
  ready: Scored
  tone: Tone
  /** Two columns from the sm breakpoint up, for roomy places; the narrow card stays one column. */
  columns?: 1 | 2
}) {
  const t = TONE[tone]
  const parts = new Map(ready.components.map(c => [c.key, c]))
  const gaps = new Map(ready.gaps.map(g => [g.key, g]))
  return (
    <ul
      className={`grid min-w-0 gap-2.5 ${columns === 2 ? 'grid-cols-[minmax(0,1fr)] sm:grid-cols-[repeat(2,minmax(0,1fr))]' : 'grid-cols-[minmax(0,1fr)]'}`}
    >
      {COMPONENT_ORDER.map(({ key, label }) => {
        const c = parts.get(key)
        if (!c) {
          return (
            <li key={key} className={`flex min-w-0 items-center gap-3 rounded-2xl px-3.5 py-3 ${t.gapTile}`}>
              <span className={`grid size-9 shrink-0 place-items-center rounded-xl ${t.gapChip}`}>
                <Icon name={ICON[key]} className="size-[17px]" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <span className={`truncate text-[13px] font-semibold ${t.muted}`}>{label}</span>
                  <span className={`font-heading text-[16px] font-extrabold ${t.muted}`}>—</span>
                </div>
                <small className={`mt-0.5 block text-[12px] leading-snug ${t.muted}`}>{gaps.get(key)?.note}</small>
              </div>
            </li>
          )
        }
        const fill = c.score >= 70 ? t.good : c.score >= 50 ? t.mid : t.low
        return (
          <li key={key} className={`flex min-w-0 items-center gap-3 rounded-2xl px-3.5 py-3 ${t.tile}`}>
            <span className={`grid size-9 shrink-0 place-items-center rounded-xl ${t.chip}`}>
              <Icon name={ICON[key]} className="size-[17px]" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2">
                <span className={`truncate text-[13px] font-semibold ${t.label}`}>{label}</span>
                <span className={`font-heading text-[18px] leading-none font-extrabold tabular-nums ${t.label}`}>
                  {c.value}
                  <span className={`ml-0.5 text-[10px] font-medium ${t.unit}`}>/100</span>
                </span>
              </div>
              <div className={`mt-1.5 h-1.5 overflow-hidden rounded-full ${t.track}`} aria-hidden="true">
                <div className={`h-full rounded-full ${fill}`} style={{ width: `${c.value}%` }} />
              </div>
              <small className={`mt-1.5 block text-[12px] leading-snug ${t.muted}`}>{c.detail}</small>
            </div>
          </li>
        )
      })}
    </ul>
  )
}

/** The method note, folded away: it matters once, not every time the card is read. */
export function HowItWorks({ limited, tone = 'light' }: { limited: boolean; tone?: Tone }) {
  const muted = tone === 'dark' ? 'text-white/55 hover:text-white/80' : 'text-ws-text-muted hover:text-ws-text'
  return (
    <details className="group mt-4">
      <summary
        className={`flex w-fit cursor-pointer list-none items-center gap-1.5 text-[12px] font-semibold transition-colors ${muted} [&::-webkit-details-marker]:hidden`}
      >
        <Icon name="info" className="size-3.5" />
        Cara skor ini dihitung
        <Icon name="chevron" className="size-3.5 transition-transform group-open:rotate-180" />
      </summary>
      <p className={`mt-2 text-[12px] leading-relaxed ${tone === 'dark' ? 'text-white/55' : 'text-ws-text-muted'}`}>
        Aturan sederhana dari tidur, HRV, denyut istirahat, stres, Body Battery, dan beban latihanmu dibanding
        rata-ratamu sendiri. Stres, Body Battery, dan beban memakai skala 0 sampai 100 seperti di Garmin; untuk stres
        dan beban, angka lebih tinggi berarti lebih berat. Bukan skor Training Readiness Garmin dan bukan saran medis.
        {limited && ' Datanya masih terbatas, jadi angkanya kasar dan bisa berubah.'}
      </p>
    </details>
  )
}
