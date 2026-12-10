import { saveCheckinAction } from '../server/actions'
import { durationMinutes, formatDuration, KIND_LABEL } from '../session-info'
import type { Band, Symptom } from '../readiness'
import type { TodayView } from '../today'
import { formatPaceRange, type Paces } from '../training-plan'
import { ReadinessDial } from './art'
import { Eyebrow, Icon, Pill } from './ui'

type Headline = readonly [string, string]
const BAND: Record<Band, { head: Headline; line: string }> = {
  siap: { head: ['Siap', 'latihan.'], line: 'Tidur, HRV, dan bebanmu mendukung sesi hari ini sesuai rencana.' },
  cukup: { head: ['Cukup', 'siap.'], line: 'Jalankan sesinya, tapi pertimbangkan versi yang sedikit lebih ringan.' },
  rendah: { head: ['Kesiapan', 'rendah.'], line: 'Pilih sesi yang lebih ringan dan jaga napas tetap santai.' },
  'sangat-rendah': { head: ['Perlu', 'pulih.'], line: 'Tubuhmu butuh istirahat. Jangan memaksa hari ini.' },
}
const SYMPTOMS: { value: Symptom; label: string }[] = [
  { value: 'sehat', label: 'Sehat' },
  { value: 'lemas', label: 'Lemas' },
  { value: 'demam', label: 'Demam' },
  { value: 'sakit', label: 'Sakit' },
]
const SYMPTOM_LABEL: Record<Symptom, string> = { sehat: 'Sehat', lemas: 'Lemas', demam: 'Demam', sakit: 'Sakit' }
const bar = (score: number) => (score >= 70 ? 'bg-[#9cc4b1]' : score >= 50 ? 'bg-[#e6b84f]' : 'bg-ws-accent')
const km = (n: number) => `${n.toFixed(1).replace(/\.0$/, '').replace('.', ',')} km`

/** A small labelled figure inside the session card. */
function Stat({ label, value, className = '' }: { label: string; value: string; className?: string }) {
  return (
    <div className={`rounded-2xl bg-ws-surface-subtle px-4 py-3 ${className}`}>
      <dt className="text-[12px] text-ws-text-muted">{label}</dt>
      <dd className="mt-1 whitespace-nowrap font-heading text-[20px] leading-tight font-extrabold tracking-[-0.03em] tabular-nums">
        {value}
      </dd>
    </div>
  )
}

/**
 * Readiness for one day as the dark hero of the page: the score and what it is made of on the left, the session and the
 * check-in on a light card on the right. The decision comes from decideToday(); this only presents it. Past days report
 * what was planned and run, future days only the plan.
 */
export default function ReadinessPanel({
  view,
  paces,
  back,
  dateLabel,
}: {
  view: TodayView
  paces: Paces | null
  back: string
  dateLabel: string
}) {
  const { ready, symptom, planned, advice, recovery, mode, ranKm } = view
  const sick = symptom === 'demam' || symptom === 'sakit'
  const scored = ready.score !== null
  const head: Headline =
    mode === 'future'
      ? ['Belum', 'waktunya.']
      : sick
        ? ['Istirahat', 'dulu.']
        : scored
          ? BAND[ready.band].head
          : ['Belum bisa', 'dinilai.']
  const line =
    mode === 'future'
      ? 'Kesiapan dinilai pada harinya, dari tidur dan HRV pagi itu. Sekarang yang tersedia baru rencananya.'
      : sick
        ? 'Kamu mencatat demam atau sakit. Pulih lebih penting daripada jarak.'
        : scored
          ? BAND[ready.band].line
          : 'Belum cukup data tidur atau HRV untuk hari ini. Sinkronkan Garmin, lalu cek lagi.'

  // What to show as the session: today's advice (possibly lighter), otherwise the plan as written.
  const shown = advice ?? (planned ? { kind: planned.kind, km: planned.km, changed: false, note: '' } : null)
  const pace = !shown
    ? null
    : advice && advice.changed && shown.kind === 'easy'
      ? (paces?.easy ?? null)
      : shown.kind === 'quality'
        ? (paces?.tempo ?? null)
        : (planned?.pace ?? paces?.easy ?? null)
  const minutes = shown && shown.kind !== 'rest' && pace ? durationMinutes(shown.km, pace) : null
  const status =
    mode !== 'today'
      ? null
      : shown?.kind === 'rest'
        ? { tone: 'error' as const, text: 'Istirahat' }
        : advice?.changed
          ? { tone: 'warning' as const, text: 'Disesuaikan' }
          : shown
            ? { tone: 'success' as const, text: 'Sesuai rencana' }
            : null
  const cardTitle = mode === 'today' ? 'SARAN HARI INI' : mode === 'past' ? 'RENCANA & REALISASI' : 'RENCANA'

  return (
    <section
      aria-label={`Kesiapan ${dateLabel}`}
      className="mb-6 grid gap-6 rounded-[24px] bg-ws-primary p-4 text-white sm:p-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.92fr)] lg:p-8"
    >
      <div className="min-w-0 p-1 sm:p-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Eyebrow className="!mb-0 !text-ws-accent">
            <Icon name="heart" className="size-4" /> KESIAPAN · {dateLabel.toUpperCase()}
          </Eyebrow>
          <span className="rounded-md border border-white/20 px-2.5 py-1 text-[11px] font-semibold text-white/70">
            Perkiraan Ritme
          </span>
        </div>

        <div className="mt-6 flex items-center gap-5 sm:gap-7">
          {scored && mode !== 'future' ? (
            <ReadinessDial
              score={ready.score}
              label={`Kesiapan ${ready.score} dari 100`}
              dark
              className="size-[132px] shrink-0 sm:size-[164px]"
            />
          ) : (
            <div
              aria-hidden="true"
              className="grid size-[132px] shrink-0 place-items-center rounded-full border-[8px] border-white/10 font-heading text-[32px] font-extrabold text-white/40 sm:size-[164px]"
            >
              —
            </div>
          )}
          <div className="min-w-0">
            <h2 className="font-heading text-[clamp(30px,3.4vw,46px)] leading-[1.02] font-extrabold tracking-[-0.045em]">
              {head[0]}
              <br />
              <span className="text-ws-accent">{head[1]}</span>
            </h2>
          </div>
        </div>
        <p className="mt-5 max-w-[520px] text-[14px] leading-relaxed text-white/70">{line}</p>

        {scored && mode !== 'future' && (
          <ul className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {ready.components.map(c => (
              <li key={c.key} className="min-w-0 rounded-2xl bg-white/[.06] px-3.5 py-3">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="truncate text-[12px] text-white/60">{c.label}</span>
                  <strong className="font-heading text-[18px] tabular-nums">{Math.round(c.score)}</strong>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10" aria-hidden="true">
                  <div className={`h-full rounded-full ${bar(c.score)}`} style={{ width: `${Math.round(c.score)}%` }} />
                </div>
                <small className="mt-1.5 block text-[12px] leading-snug text-white/55">{c.detail}</small>
              </li>
            ))}
          </ul>
        )}

        {scored && mode !== 'future' && ready.conflicts.length > 0 && (
          <div className="mt-4 flex gap-2.5 rounded-2xl bg-ws-warning-background px-4 py-3 text-[13px] leading-relaxed text-ws-warning-text">
            <Icon name="info" className="mt-0.5 size-4 shrink-0" />
            <div>
              <strong className="block">Data tidur atau pemulihan mungkin belum lengkap</strong>
              {ready.conflicts.join(' ')} Estimasi ini terbatas, jadi jangan dijadikan satu-satunya dasar.
            </div>
          </div>
        )}
      </div>

      <div className="min-w-0 rounded-[20px] bg-ws-surface p-5 text-ws-text sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Eyebrow className="!mb-0">{cardTitle}</Eyebrow>
          {status && <Pill tone={status.tone}>{status.text}</Pill>}
          {mode === 'past' && symptom && <Pill tone="neutral">Badan: {SYMPTOM_LABEL[symptom]}</Pill>}
        </div>

        {shown ? (
          <>
            <h3 className="mt-4 font-heading text-[clamp(26px,2.6vw,34px)] leading-tight font-extrabold tracking-[-0.04em]">
              {shown.kind === 'rest' ? 'Istirahat atau jalan santai' : KIND_LABEL[shown.kind]}
            </h3>
            {shown.kind !== 'rest' && (
              <dl className="mt-4 grid grid-cols-2 gap-2.5">
                <Stat label="Jarak" value={km(shown.km)} />
                <Stat label="Durasi" value={minutes ? `≈ ${formatDuration(minutes)}` : '—'} />
                <Stat label="Pace /km" value={pace ? formatPaceRange(pace) : '—'} className="col-span-2" />
              </dl>
            )}
            {advice?.changed && planned && (
              <p className="mt-3 text-[13px] text-ws-text-muted">
                Rencana awal: {KIND_LABEL[planned.kind]} {km(planned.km)}
              </p>
            )}
            {advice?.note && <p className="mt-3 text-[14px] leading-relaxed">{advice.note}</p>}
          </>
        ) : (
          <p className="mt-4 rounded-2xl border border-dashed border-ws-border px-4 py-5 text-[14px] leading-relaxed text-ws-text-muted">
            {mode === 'today'
              ? 'Hari ini tidak ada sesi terjadwal. Pakai untuk pulih, atau atur target di Rencana latihan.'
              : 'Tidak ada sesi terjadwal di hari ini.'}
          </p>
        )}

        {mode === 'past' && (
          <p className="mt-4 flex items-center gap-2 rounded-2xl bg-ws-surface-subtle px-4 py-3 text-[14px]">
            <Icon name={ranKm > 0 ? 'check' : 'calendar'} className="size-4 shrink-0 text-ws-green" />
            {ranKm > 0 ? (
              <span>
                Dilari: <strong>{km(ranKm)}</strong>
              </span>
            ) : (
              <span className="text-ws-text-muted">Belum ada lari tercatat di hari ini.</span>
            )}
          </p>
        )}
        {mode === 'today' && view.ranToday && (
          <p className="mt-4 flex items-center gap-2 rounded-2xl bg-ws-success-background px-4 py-3 text-[14px] font-semibold text-ws-success-text">
            <Icon name="check" className="size-4 shrink-0" /> Larimu hari ini sudah tercatat.
          </p>
        )}

        {recovery && shown && (shown.kind !== 'rest' || sick) && (
          <p className="mt-4 flex items-start gap-2 text-[13px] text-ws-text-muted">
            <Icon name="clock" className="mt-0.5 size-4 shrink-0" />
            <span>
              Siap latihan keras lagi: <strong className="text-ws-text">{recovery.label}</strong> (estimasi).
            </span>
          </p>
        )}

        {mode === 'today' && (
          <form action={saveCheckinAction} className="mt-5 border-t border-ws-border pt-5">
            <input type="hidden" name="back" value={back} />
            <span className="mb-2.5 block text-[14px] font-semibold">Bagaimana badanmu hari ini?</span>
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

        <small className="mt-5 block text-[12px] leading-relaxed text-ws-text-muted">
          Aturan sederhana dari tidur, HRV, denyut istirahat, stres, Body Battery, dan beban latihanmu dibanding
          rata-ratamu sendiri. Bukan skor Training Readiness Garmin dan bukan saran medis.
          {scored &&
            ready.limited &&
            mode !== 'future' &&
            ' Datanya masih terbatas, jadi angkanya kasar dan bisa berubah.'}
        </small>
      </div>
    </section>
  )
}
