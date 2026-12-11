import { weeklyLoad } from '../readiness'
import { Eyebrow, Icon, Pill } from './ui'

const LABELS = ['3 pekan lalu', '2 pekan lalu', 'Pekan lalu', '7 hari terakhir']

/** Four 7-day training-load blocks against their average. Load is minutes weighted by effort (RPE, or the watch's aerobic stress); without either it is minutes. */
export default function LoadChart({ load }: { load: ReturnType<typeof weeklyLoad> }) {
  const { weeks, average, ratio, rated, total } = load
  if (total === 0) {
    return (
      <section
        aria-label="Beban latihan"
        className="flex items-start gap-3 rounded-2xl border border-dashed border-[#b7cbc0] bg-ws-surface px-5 py-4 text-[13px] leading-relaxed text-ws-text-muted"
      >
        <Icon name="activity" className="mt-0.5 size-4 shrink-0" />
        <span>
          <strong className="block text-ws-text">Beban latihan belum bisa ditampilkan</strong>
          Grafik 7 hari vs rata-rata 4 pekan muncul setelah ada aktivitas lari dari 4 pekan terakhir. Sinkronkan datamu
          untuk mengisinya.
        </span>
      </section>
    )
  }
  const top = Math.max(...weeks, 1)
  const tone = ratio === null ? 'neutral' : ratio > 1.5 ? 'error' : ratio > 1.3 || ratio < 0.8 ? 'warning' : 'success'
  const verdict =
    ratio === null
      ? 'Belum ada beban'
      : ratio > 1.5
        ? 'Naik terlalu cepat'
        : ratio > 1.3
          ? 'Agak tinggi'
          : ratio < 0.8
            ? 'Di bawah biasanya'
            : 'Seimbang'
  return (
    <section
      aria-label="Beban latihan 7 hari dibanding rata-rata 4 pekan"
      className="rounded-2xl border border-ws-border bg-ws-surface p-5 sm:p-[26px]"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Eyebrow className="!mb-1.5">BEBAN LATIHAN</Eyebrow>
          <h2 className="font-heading text-[22px] leading-tight font-extrabold tracking-[-0.03em]">
            7 hari terakhir vs rata-rata 4 pekan
          </h2>
        </div>
        <Pill tone={tone}>
          {verdict}
          {ratio !== null && ` · ${ratio.toFixed(1).replace('.', ',')}×`}
        </Pill>
      </div>

      <div
        className="relative mt-6 grid h-44 grid-cols-4 items-end gap-3 sm:gap-6"
        role="img"
        aria-label={`Beban per pekan: ${weeks.join(', ')}. Rata-rata ${average}.`}
      >
        {/* the 4-week average as a dashed line across the bars */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 border-t-2 border-dashed border-ws-text/40"
          style={{ bottom: `${(average / top) * 100}%` }}
        >
          <span className="absolute -top-6 right-0 rounded bg-ws-surface px-1 text-[11px] font-semibold text-ws-text-muted">
            rata-rata {average}
          </span>
        </div>
        {weeks.map((value, i) => (
          <div key={LABELS[i]} className="flex h-full min-w-0 flex-col justify-end">
            <span className="mb-1.5 text-center font-mono text-[12px] tabular-nums text-ws-text-muted">{value}</span>
            <div
              className={`rounded-t-lg ${i === 3 ? 'bg-ws-accent' : 'bg-ws-green/70'}`}
              style={{ height: `${Math.max((value / top) * 100, value > 0 ? 3 : 0)}%` }}
            />
          </div>
        ))}
      </div>
      <div className="mt-2 grid grid-cols-4 gap-3 sm:gap-6">
        {LABELS.map((label, i) => (
          <span
            key={label}
            className={`text-center text-[11px] sm:text-[12px] ${i === 3 ? 'font-semibold' : 'text-ws-text-muted'}`}
          >
            {label}
          </span>
        ))}
      </div>

      <p className="mt-4 text-[12px] leading-relaxed text-ws-text-muted">
        Satuan beban: menit latihan dikali tingkat usaha (skala 1 sampai 10, dibagi 5), jadi 1 unit setara 1 menit usaha
        sedang.{' '}
        {total === 0
          ? 'Belum ada aktivitas 4 pekan terakhir.'
          : rated === 0
            ? 'Belum ada data usaha dari jam, jadi beban dihitung dari durasi saja.'
            : `Usaha diperkirakan dari data jam untuk ${rated} dari ${total} aktivitas; sisanya dihitung sebagai usaha sedang (5).`}{' '}
        Rasio 0,8 sampai 1,3 dianggap seimbang. Ini perkiraan, bukan angka Training Load Garmin.
      </p>
    </section>
  )
}
