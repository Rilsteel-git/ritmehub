import { saveCheckinAction } from '../server/actions'
import { durationMinutes, formatDuration, KIND_LABEL } from '../session-info'
import type { Band, Symptom } from '../readiness'
import type { TodayView } from '../today'
import { formatPaceRange, type Paces } from '../training-plan'
import { ReadinessDial } from './art'
import { Card, Eyebrow, Icon, Pill } from './ui'

const BAND: Record<Band, { title: string; tone: 'success' | 'warning' | 'error'; line: string }> = {
  siap: { title: 'Siap latihan', tone: 'success', line: 'Kondisimu mendukung sesi hari ini sesuai rencana.' },
  cukup: {
    title: 'Cukup siap',
    tone: 'warning',
    line: 'Jalankan, tapi pertimbangkan versi yang sedikit lebih ringan.',
  },
  rendah: {
    title: 'Kesiapan rendah',
    tone: 'warning',
    line: 'Pilih sesi yang lebih ringan dan jaga napas tetap santai.',
  },
  'sangat-rendah': { title: 'Perlu pulih', tone: 'error', line: 'Tubuhmu butuh istirahat. Jangan memaksa hari ini.' },
}
const SYMPTOMS: { value: Symptom; label: string }[] = [
  { value: 'sehat', label: 'Sehat' },
  { value: 'lemas', label: 'Lemas' },
  { value: 'demam', label: 'Demam' },
  { value: 'sakit', label: 'Sakit' },
]
const barColor = (score: number) => (score >= 70 ? 'bg-ws-green' : score >= 50 ? 'bg-[#d6a23c]' : 'bg-ws-accent')
const km = (n: number) => `${n.toFixed(1).replace(/\.0$/, '')} km`

/**
 * Today's readiness at a glance: score, what to do with the planned session, what the number is made of, the symptom
 * check-in and honest caveats. Used on the Today and plan pages; the decision itself comes from decideToday().
 */
export default function ReadinessPanel({ view, paces, back }: { view: TodayView; paces: Paces | null; back: string }) {
  const { ready, symptom, planned, advice, recovery, ranToday } = view
  const sick = symptom === 'demam' || symptom === 'sakit'
  const band = ready.score === null ? null : BAND[ready.band]
  const headline = sick
    ? {
        title: 'Istirahat dulu',
        tone: 'error' as const,
        line: 'Kamu mencatat gejala demam atau sakit. Pulih lebih penting.',
      }
    : band
  // The session that is actually advised: the plan, or the lighter version, or rest.
  const kind = advice ? advice.kind : null
  const shownKm = advice ? advice.km : null
  const pace =
    kind === 'quality'
      ? paces?.tempo
      : kind === 'easy'
        ? advice?.changed
          ? paces?.easy
          : (planned?.pace ?? paces?.easy)
        : kind === 'long'
          ? (planned?.pace ?? paces?.long)
          : null
  const minutes = shownKm && pace ? durationMinutes(shownKm, pace) : null

  return (
    <Card className="mb-6 overflow-hidden !p-0">
      <div className="grid gap-0 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <div className="p-5 sm:p-[26px]">
          <div className="flex items-center justify-between gap-3">
            <Eyebrow className="!mb-0">KESIAPAN HARI INI</Eyebrow>
            <Pill tone="outline">Perkiraan Ritme</Pill>
          </div>

          <div className="mt-5 flex items-center gap-4 sm:gap-6">
            {ready.score === null ? (
              <div className="grid size-28 shrink-0 place-items-center rounded-full border-[8px] border-ws-surface-subtle font-heading text-[28px] font-extrabold text-ws-text-muted sm:size-32">
                —
              </div>
            ) : (
              <ReadinessDial
                score={ready.score}
                label={`Kesiapan ${ready.score} dari 100`}
                className="size-28 shrink-0 sm:size-32"
              />
            )}
            <div className="min-w-0">
              <h2 className="font-heading text-[22px] leading-tight font-extrabold tracking-[-0.03em] sm:text-[26px]">
                {headline ? headline.title : 'Belum bisa dinilai'}
              </h2>
              <p className="mt-1.5 text-[14px] leading-relaxed text-ws-text-muted">
                {headline
                  ? headline.line
                  : ready.score === null && ready.reason === 'no-recent-data'
                    ? 'Belum ada data tidur atau HRV terbaru. Sinkronkan Garmin untuk menilai kondisimu.'
                    : 'Datanya belum cukup. Sinkronkan Garmin beberapa hari.'}
              </p>
            </div>
          </div>

          {ready.score !== null && (
            <ul className="mt-6 grid gap-x-6 gap-y-3.5 sm:grid-cols-2">
              {ready.components.map(c => (
                <li key={c.key} className="min-w-0">
                  <div className="flex items-baseline justify-between gap-2 text-[13px]">
                    <strong className="font-semibold">{c.label}</strong>
                    <span className="font-mono text-[12px] tabular-nums text-ws-text-muted">{Math.round(c.score)}</span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-ws-surface-subtle" aria-hidden="true">
                    <div
                      className={`h-full rounded-full ${barColor(c.score)}`}
                      style={{ width: `${Math.round(c.score)}%` }}
                    />
                  </div>
                  <small className="mt-1 block truncate text-[12px] text-ws-text-muted">{c.detail}</small>
                </li>
              ))}
            </ul>
          )}

          {ready.score !== null && ready.conflicts.length > 0 && (
            <div className="mt-5 flex gap-2.5 rounded-xl border border-[#efdfbd] bg-ws-warning-background px-3.5 py-3 text-[13px] leading-relaxed text-ws-warning-text">
              <Icon name="info" className="mt-0.5 size-4" />
              <div>
                <strong className="block">Data tidur atau pemulihan mungkin belum lengkap</strong>
                {ready.conflicts.join(' ')} Estimasi ini terbatas, jadi jangan dijadikan satu-satunya dasar.
              </div>
            </div>
          )}
        </div>

        <div className="border-t border-ws-border bg-ws-surface-subtle/60 p-5 sm:p-[26px] lg:border-t-0 lg:border-l">
          <Eyebrow className="!mb-3">SARAN HARI INI</Eyebrow>
          {planned && advice ? (
            <div
              className={`rounded-2xl border px-4 py-4 ${
                advice.kind === 'rest'
                  ? 'border-[#efc9c9] bg-ws-error-background'
                  : advice.changed
                    ? 'border-[#efdfbd] bg-ws-warning-background'
                    : 'border-[#bfdccb] bg-ws-success-background'
              }`}
            >
              <div className="font-heading text-[24px] leading-tight font-extrabold tracking-[-0.03em]">
                {advice.kind === 'rest' ? 'Istirahat atau jalan santai' : KIND_LABEL[advice.kind]}
                {advice.kind !== 'rest' && (
                  <span className="ml-2 font-body text-[18px] font-bold">{km(advice.km)}</span>
                )}
              </div>
              {advice.kind !== 'rest' && (
                <p className="mt-1.5 text-[13px] text-ws-text-muted tabular-nums">
                  {minutes ? `≈ ${formatDuration(minutes)}` : ''}
                  {minutes && pace ? ' · ' : ''}
                  {pace ? `pace ${formatPaceRange(pace)} /km` : minutes ? '' : 'Pace belum bisa dihitung.'}
                </p>
              )}
              {advice.changed && (
                <p className="mt-2.5 text-[13px] text-ws-text-muted">
                  Rencana awal: {KIND_LABEL[planned.kind]} {km(planned.km)}.
                </p>
              )}
              {advice.note && <p className="mt-2 text-[13px] leading-relaxed">{advice.note}</p>}
              {ranToday && (
                <p className="mt-2 text-[13px] font-semibold text-ws-green">Larimu hari ini sudah tercatat.</p>
              )}
            </div>
          ) : (
            <p className="rounded-2xl border border-dashed border-[#b7cbc0] px-4 py-4 text-[13px] leading-relaxed text-ws-text-muted">
              {planned === null && view.advice === null
                ? 'Hari ini tidak ada sesi terjadwal. Gunakan untuk pulih, atau atur target di Rencana latihan.'
                : 'Atur target event agar saran sesi muncul.'}
            </p>
          )}

          {recovery && planned && (advice?.kind !== 'rest' || sick) && (
            <p className="mt-3 flex items-start gap-2 text-[13px] text-ws-text-muted">
              <Icon name="clock" className="mt-0.5 size-4" />
              <span>
                Siap latihan keras lagi: <strong className="text-ws-text">{recovery.label}</strong> (estimasi).
              </span>
            </p>
          )}

          <form action={saveCheckinAction} className="mt-5">
            <input type="hidden" name="back" value={back} />
            <span className="mb-2 block text-[13px] font-semibold">Bagaimana badanmu hari ini?</span>
            <span className="grid grid-cols-4 gap-1.5 rounded-xl border border-ws-border bg-ws-surface p-1">
              {SYMPTOMS.map(item => (
                <button
                  key={item.value}
                  name="status"
                  value={item.value}
                  aria-pressed={symptom === item.value}
                  className="min-h-10 rounded-lg px-1 text-[13px] font-semibold text-ws-text-muted transition-colors hover:bg-ws-surface-subtle hover:text-ws-text aria-pressed:bg-ws-primary aria-pressed:text-ws-primary-text"
                >
                  {item.label}
                </button>
              ))}
            </span>
          </form>

          <small className="mt-4 block text-[12px] leading-relaxed text-ws-text-muted">
            Aturan sederhana dari tidur, HRV, denyut istirahat, stres, Body Battery, dan beban latihanmu dibanding
            rata-rata harimu sendiri. Bukan skor Training Readiness Garmin dan bukan saran medis.
            {ready.score !== null && ready.limited && ' Datanya masih terbatas, jadi angkanya kasar dan bisa berubah.'}
          </small>
        </div>
      </div>
    </Card>
  )
}
