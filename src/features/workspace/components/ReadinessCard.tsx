import type { Band } from '../readiness'
import type { TodayView } from '../today'
import { ReadinessDial } from './art'
import ReadinessNote from './ReadinessNote'
import ReadinessRows, { HowItWorks } from './ReadinessRows'
import { Eyebrow, Icon, Pill } from './ui'

const BAND: Record<Band, { head: string; accent: string; line: string; tone: 'success' | 'warning' | 'error' }> = {
  siap: { head: 'Siap', accent: 'latihan.', line: 'Tidur, HRV, dan bebanmu mendukung latihan.', tone: 'success' },
  cukup: { head: 'Cukup', accent: 'siap.', line: 'Boleh latihan, sebaiknya versi yang lebih ringan.', tone: 'warning' },
  rendah: {
    head: 'Kesiapan',
    accent: 'rendah.',
    line: 'Pilih yang ringan dan jaga napas tetap santai.',
    tone: 'warning',
  },
  'sangat-rendah': { head: 'Perlu', accent: 'pulih.', line: 'Tubuhmu butuh istirahat. Jangan memaksa.', tone: 'error' },
}

/**
 * Compact light readiness card for the Today and History pages (the plan page has its own dark hero). Shows the score and
 * what it is made of; the check-in lives on the plan page.
 */
export default function ReadinessCard({ view, dateLabel }: { view: TodayView; dateLabel: string }) {
  const { ready, symptom, mode } = view
  const sick = symptom === 'demam' || symptom === 'sakit'
  const scored = ready.score !== null && mode !== 'future'
  const band = scored ? BAND[ready.band] : null

  return (
    <section
      aria-label={`Kesiapan ${dateLabel}`}
      className="flex min-w-0 flex-col rounded-[24px] border border-ws-border bg-ws-surface p-5 shadow-card sm:p-7"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Eyebrow className="!mb-0">
          <Icon name="heart" className="size-4" /> KESIAPAN · {dateLabel.toUpperCase()}
        </Eyebrow>
        <Pill tone="outline">Perkiraan Ritme</Pill>
      </div>

      <div className="mt-5 flex items-center gap-5 rounded-[20px] bg-ws-surface-subtle p-4 sm:gap-6 sm:p-5">
        {scored ? (
          <ReadinessDial
            score={ready.score!}
            label={`Kesiapan ${ready.score} dari 100`}
            className="size-28 shrink-0 sm:size-32"
          />
        ) : (
          <div
            aria-hidden="true"
            className="grid size-28 shrink-0 place-items-center rounded-full border-[8px] border-white font-heading text-[28px] font-extrabold text-ws-text-muted sm:size-32"
          >
            —
          </div>
        )}
        <div className="min-w-0">
          <h2 className="font-heading text-[clamp(24px,2.4vw,32px)] leading-[1.05] font-extrabold tracking-[-0.04em]">
            {sick ? 'Istirahat' : band ? band.head : 'Belum bisa'}
            <br />
            <span className="text-ws-green">{sick ? 'dulu.' : band ? band.accent : 'dinilai.'}</span>
          </h2>
          <p className="mt-2 text-[13px] leading-relaxed text-ws-text-muted">
            {sick
              ? 'Kamu mencatat demam atau sakit. Pulih dulu.'
              : band
                ? band.line
                : mode === 'future'
                  ? 'Dinilai pada harinya.'
                  : 'Belum cukup data tidur atau HRV. Sinkronkan Garmin.'}
          </p>
        </div>
      </div>

      {scored && (
        <div className="mt-5 grid min-w-0 grid-cols-[minmax(0,1fr)] gap-3">
          <ReadinessRows ready={ready} tone="light" />
          <ReadinessNote notes={ready.conflicts} />
        </div>
      )}

      <div className="mt-auto">
        <HowItWorks limited={scored && ready.limited} />
      </div>
    </section>
  )
}
