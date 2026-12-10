import type { RunFixture } from '../data/runs'
import { splitChart, type ChartMetric } from '../run-stats'
import { EmptyState } from './ui'

export default function SplitChart({
  run,
  metric,
  selected,
  hrMissing,
}: {
  run: RunFixture
  metric: ChartMetric
  selected: number
  hrMissing: boolean
}) {
  const isHr = metric === 'hr'
  if (isHr && hrMissing)
    return (
      <EmptyState title="HR belum tersedia">
        Tidak ada nilai pengganti yang dibuat. Grafik pace tetap bisa dilihat.
      </EmptyState>
    )
  const chart = splitChart(run, metric)
  if (!chart) return <EmptyState title="Belum ada data untuk grafik ini." />
  const color = isHr ? 'var(--color-chart-heart-rate)' : 'var(--color-chart-pace)'
  return (
    <svg
      viewBox="0 0 760 230"
      className="my-4 w-full font-mono text-[11px]"
      role="img"
      aria-label={`${isHr ? 'HR rata-rata' : 'Pace rata-rata'} tiap split kilometer. Nilai lengkap ada di tabel.`}
    >
      <text x="5" y="18" className="fill-ws-text-muted">
        {isHr ? 'bpm' : 'min/km'}
      </text>
      {chart.ticks.map(tick => (
        <g key={tick.y}>
          <line x1="60" x2="720" y1={tick.y} y2={tick.y} stroke="var(--color-chart-grid)" />
          <text x="5" y={tick.y + 5} className="fill-ws-text-muted">
            {tick.label}
          </text>
        </g>
      ))}
      {chart.segments.map((segment, i) => (
        <polyline
          key={i}
          points={segment.map(p => `${p.x},${p.y}`).join(' ')}
          fill="none"
          stroke={color}
          strokeWidth="3"
          strokeLinejoin="round"
        />
      ))}
      {chart.points.map((p, i) => p && <circle key={i} cx={p.x} cy={p.y} r={i === selected ? 6 : 3} fill={color} />)}
      <text x="60" y="215" className="fill-ws-text-muted">
        0 km
      </text>
      <text x="680" y="215" className="fill-ws-text-muted">
        {chart.totalKm.toFixed(1)} km
      </text>
    </svg>
  )
}
