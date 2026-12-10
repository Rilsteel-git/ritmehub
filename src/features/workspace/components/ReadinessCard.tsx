import { saveCheckinAction } from '../server/actions'
import { durationMinutes, formatDuration, KIND_LABEL } from '../session-info'
import type { Band, Symptom } from '../readiness'
import type { TodayView } from '../today'
import { formatPaceRange, type Paces } from '../training-plan'
import { ReadinessDial } from './art'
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
const SYMPTOMS: { value: Symptom; label: string }[] = [
  { value: 'sehat', label: 'Sehat' },
  { value: 'lemas', label: 'Lemas' },
  { value: 'demam', label: 'Demam' },
  { value: 'sakit', label: 'Sakit' },
]
const SYMPTOM_LABEL: Record<Symptom, string> = { sehat: 'Sehat', lemas: 'Lemas', demam: 'Demam', sakit: 'Sakit' }
const bar = (score: number) => (score >= 70 ? 'bg-ws-green' : score >= 50 ? 'bg-[#d6a23c]' : 'bg-ws-accent')
const km = (n: number) => `${n.toFixed(1).replace(/\.0$/, '').replace('.', ',')} km`

/**
 * Compact light readiness card for the Today and History pages (the plan page has its own dark hero). Shows the score and
 * what it is made of; the check-in is offered only for today. With `session`, it also summarises the planned session.
 */
export default function ReadinessCard({
  view,
  paces,
  dateLabel,
  back,
  session = false,
}: {
  view: TodayView
  paces: Paces | null
  dateLabel: string
  /** Page to return to after the check-in; leave out where no check-in is offered. */
  back?: string
  session?: boolean
}) {
  const { ready, symptom, planned, advice, mode, ranKm } = view
  const sick = symptom === 'demam' || symptom === 'sakit'
  const scored = ready.score !== null && mode !== 'future'
  const band = scored ? BAND[ready.band] : null
  const shown = advice ?? (planned ? { kind: planned.kind, km: planned.km } : null)
  const pace =
    shown && shown.kind !== 'rest' ? (shown.kind === 'quality' ? paces?.tempo : (planned?.pace ?? paces?.easy)) : null
  const minutes = shown && shown.kind !== 'rest' && pace ? durationMinutes(shown.km, pace) : null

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
        <ul className="mt-5 grid gap-x-6 gap-y-4 sm:grid-cols-2">
          {ready.components.map(c => (
            <li key={c.key} className="min-w-0">
              <div className="flex items-baseline justify-between gap-2 text-[13px]">
                <strong className="font-semibold">{c.label}</strong>
                <span className="font-heading text-[16px] font-extrabold tabular-nums">{Math.round(c.score)}</span>
              </div>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-ws-surface-subtle" aria-hidden="true">
                <div className={`h-full rounded-full ${bar(c.score)}`} style={{ width: `${Math.round(c.score)}%` }} />
              </div>
              <small className="mt-1 block text-[12px] text-ws-text-muted">{c.detail}</small>
            </li>
          ))}
        </ul>
      )}

      {scored && ready.conflicts.length > 0 && (
        <div className="mt-5 flex gap-2.5 rounded-2xl border border-[#efdfbd] bg-ws-warning-background px-4 py-3 text-[13px] leading-relaxed text-ws-warning-text">
          <Icon name="info" className="mt-0.5 size-4 shrink-0" />
          <div>
            <strong className="block">Data tidur atau pemulihan mungkin belum lengkap</strong>
            {ready.conflicts.join(' ')} Estimasi ini terbatas.
          </div>
        </div>
      )}

      {session && (
        <div className="mt-5 rounded-2xl border border-ws-border px-4 py-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Eyebrow className="!mb-0">{mode === 'today' ? 'SESI HARI INI' : 'RENCANA HARI ITU'}</Eyebrow>
            {mode === 'past' && symptom && <Pill tone="neutral">Badan: {SYMPTOM_LABEL[symptom]}</Pill>}
          </div>
          {shown ? (
            <p className="mt-2 font-heading text-[20px] font-extrabold tracking-[-0.03em]">
              {shown.kind === 'rest' ? 'Istirahat atau jalan santai' : `${KIND_LABEL[shown.kind]} · ${km(shown.km)}`}
              {minutes && (
                <span className="ml-2 font-body text-[14px] font-semibold text-ws-text-muted">
                  ≈ {formatDuration(minutes)}
                </span>
              )}
            </p>
          ) : (
            <p className="mt-2 text-[14px] text-ws-text-muted">Tidak ada sesi terjadwal.</p>
          )}
          {pace && <p className="mt-1 text-[13px] text-ws-text-muted">Pace {formatPaceRange(pace)} /km</p>}
          {mode === 'past' && (
            <p className="mt-2 text-[13px]">
              {ranKm > 0 ? (
                <>
                  Dilari: <strong>{km(ranKm)}</strong>
                </>
              ) : (
                <span className="text-ws-text-muted">Belum ada lari tercatat.</span>
              )}
            </p>
          )}
        </div>
      )}

      {back && mode === 'today' && (
        <form action={saveCheckinAction} className="mt-5">
          <input type="hidden" name="back" value={back} />
          <span className="mb-2 block text-[14px] font-semibold">Bagaimana badanmu hari ini?</span>
          <span className="grid grid-cols-4 gap-1 rounded-2xl bg-ws-surface-subtle p-1">
            {SYMPTOMS.map(item => (
              <button
                key={item.value}
                name="status"
                value={item.value}
                aria-pressed={symptom === item.value}
                className="min-h-11 rounded-xl px-1 text-[14px] font-semibold text-ws-text-muted transition-colors hover:text-ws-text aria-pressed:bg-ws-primary aria-pressed:text-white"
              >
                {item.label}
              </button>
            ))}
          </span>
        </form>
      )}

      <small className="mt-auto block pt-5 text-[12px] leading-relaxed text-ws-text-muted">
        Aturan sederhana dari tidur, HRV, denyut istirahat, stres, Body Battery, dan bebanmu dibanding rata-ratamu
        sendiri. Bukan skor Training Readiness Garmin dan bukan saran medis.
        {scored && ready.limited && ' Datanya masih terbatas, jadi angkanya kasar.'}
      </small>
    </section>
  )
}
