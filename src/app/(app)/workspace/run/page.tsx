import type { Metadata } from 'next'
import Link from 'next/link'
import { garminState } from '@/features/garmin/state'
import SplitChart from '@/features/workspace/components/SplitChart'
import {
  Card,
  CardHead,
  EmptyState,
  Eyebrow,
  MetricCard,
  metricsGrid,
  Note,
  Notice,
  PageIntro,
  Pill,
  table,
  textLink,
  twoCols,
} from '@/features/workspace/components/ui'
import { findRun, runFixtures } from '@/features/workspace/data/runs'
import { routes } from '@/features/workspace/nav'
import { fmtDuration, fmtPace, runTotals } from '@/features/workspace/run-stats'
import { parseRunQuery, runHref } from '@/features/workspace/run-query'
import { requireWorkspace } from '@/features/workspace/server/guard'

export const metadata: Metadata = { title: 'Analisis lari' }

const chip =
  'rounded-lg px-3.5 py-2 text-[13px] text-ws-text-muted aria-[current=true]:bg-ws-surface aria-[current=true]:font-bold aria-[current=true]:text-ws-text aria-[current=true]:shadow-[0_1px_5px_#102b2e14]'

export default async function RunPage({ searchParams }: PageProps<'/workspace/run'>) {
  await requireWorkspace(routes.run)
  if ((await garminState()).connected) {
    return (
      <>
        <PageIntro
          eyebrow="ANALISIS LARI"
          title="Setiap kilometer punya cerita."
          description="Pace dan HR per kilometer dari sesi lari yang tersinkron dari Garmin."
        />
        <Card>
          <EmptyState title="Belum ada sesi lari dari Garmin.">
            Analisis per kilometer muncul setelah ada aktivitas lari di akun Garmin-mu dan detailnya tersinkron. Contoh
            bawaan tidak ditampilkan lagi supaya tidak tertukar dengan datamu.
          </EmptyState>
          <Link href={routes.activities} className={`text-[14px] ${textLink}`}>
            Lihat aktivitas Garmin
          </Link>
        </Card>
      </>
    )
  }
  const query = parseRunQuery(await searchParams)
  const run = findRun(query.session)
  const totals = runTotals(run)
  const i = query.split
  const fastest = Math.min(...run.pace)
  const href = (change: Parameters<typeof runHref>[2]) => runHref(routes.run, query, change)
  const hrText = (hr: number | null) => (query.noHr || hr == null ? 'Belum tersedia' : `${hr} bpm`)

  return (
    <>
      <PageIntro
        eyebrow="ANALISIS LARI · DATA CONTOH"
        title="Setiap kilometer punya cerita."
        description="Lihat hasil sesi, perubahan pace dan HR, lalu rencana latihan berikutnya."
      />
      <Notice>
        Seluruh angka dan rencana pada halaman ini adalah ilustrasi, bukan rekomendasi untuk kondisi tubuhmu.
      </Notice>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-[13px] font-semibold">Pilih sesi</p>
          <nav aria-label="Pilih sesi" className="flex flex-wrap gap-1 rounded-xl bg-ws-surface-subtle p-1">
            {runFixtures.map(r => (
              <Link
                key={r.id}
                href={href({ session: r.id, split: 0 })}
                aria-current={r.id === run.id}
                scroll={false}
                className={chip}
              >
                {r.date} · {r.label}
              </Link>
            ))}
          </nav>
        </div>
        <Link href={href({ noHr: !query.noHr })} scroll={false} className="flex items-center gap-2 text-[13px]">
          <span
            aria-hidden="true"
            className={`grid size-5 place-items-center rounded-md border ${query.noHr ? 'border-ws-green bg-ws-green text-white' : 'border-ws-border bg-ws-surface'}`}
          >
            {query.noHr && '✓'}
          </span>
          Uji kondisi tanpa data HR
        </Link>
      </div>

      <div className={metricsGrid}>
        <MetricCard label="Jarak" value={totals.distance.toFixed(1)} unit="km" note={`Data sintetis · ${run.date}`} />
        <MetricCard
          label="Waktu bergerak"
          value={fmtDuration(totals.seconds)}
          unit="mnt:dtk"
          note={`Data sintetis · ${run.date}`}
        />
        <MetricCard
          label="Pace rata-rata"
          value={fmtPace(totals.pace)}
          unit="/km"
          note={`Data sintetis · ${run.date}`}
        />
        <MetricCard
          label="HR rata-rata"
          value={query.noHr || totals.hr == null ? '—' : totals.hr}
          unit={query.noHr ? undefined : 'bpm'}
          note={`Data sintetis · ${run.date}`}
        />
      </div>

      <Card>
        <CardHead
          title="Pace & HR per kilometer"
          kicker="Grafik memakai rata-rata split, bukan rekaman HR per detik."
          aside={
            <nav aria-label="Metrik grafik" className="flex gap-1 rounded-xl bg-ws-surface-subtle p-1">
              <Link
                href={href({ chart: 'pace' })}
                aria-current={query.chart === 'pace'}
                scroll={false}
                className={chip}
              >
                Pace
              </Link>
              <Link href={href({ chart: 'hr' })} aria-current={query.chart === 'hr'} scroll={false} className={chip}>
                HR
              </Link>
            </nav>
          }
        />
        <SplitChart run={run} metric={query.chart} selected={i} hrMissing={query.noHr} />

        <div className={table.wrap}>
          <table className={table.table}>
            <caption className={table.caption}>
              Split 1 km; baris terakhir dapat berupa jarak parsial. Pilih split untuk detail.
            </caption>
            <thead>
              <tr>
                {['Split', 'Jarak', 'Pace /km', 'HR rata-rata', 'Cadence', 'Elevasi netto'].map(head => (
                  <th key={head} scope="col" className={table.th}>
                    {head}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {run.pace.map((pace, j) => (
                <tr key={j} className={j === i ? 'bg-ws-success-background' : undefined}>
                  <th scope="row" className={table.td}>
                    <Link
                      href={href({ split: j })}
                      scroll={false}
                      aria-current={j === i}
                      className="font-semibold text-ws-green underline-offset-4 hover:underline aria-[current=true]:text-ws-text"
                    >
                      {j + 1}
                      {run.distances[j] < 1 ? ' · parsial' : ''}
                    </Link>
                  </th>
                  <td className={table.td}>{run.distances[j].toFixed(1)} km</td>
                  <td className={table.td}>
                    {fmtPace(pace)} {pace === fastest && <Pill>Tercepat sesi</Pill>}
                  </td>
                  <td className={table.td}>{hrText(run.hr[j])}</td>
                  <td className={table.td}>{run.cadence[j]} spm</td>
                  <td className={table.td}>
                    {run.elevation[j] > 0 ? '+' : ''}
                    {run.elevation[j]} m
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div
          aria-live="polite"
          className="mt-5 flex flex-wrap gap-4 rounded-xl border border-[#d4e0d8] bg-ws-success-background px-[18px] py-4 text-[13px]"
        >
          <strong>
            Split {i + 1} · {run.distances[i].toFixed(1)} km
          </strong>
          <span>
            Pace {fmtPace(run.pace[i])}/km · durasi {fmtDuration(run.pace[i] * run.distances[i])} · HR{' '}
            {hrText(run.hr[i]).toLowerCase()}.
          </span>
        </div>
        <Note>
          Split kilometer berbeda dari lap manual. Produksi menghitung split dari data jarak/waktu jika lap bukan 1 km;
          tidak menebak HR yang hilang.
        </Note>
      </Card>

      <div className={`${twoCols} mt-6`}>
        <Card>
          <Eyebrow>EVALUASI OTOMATIS · SKENARIO</Eyebrow>
          <h2 className="font-heading text-[22px] font-extrabold tracking-[-0.03em]">Apa yang berubah selama sesi?</h2>
          <p className="mt-3 text-[14px]">
            Pace tercepat sesi contoh ini adalah {fmtPace(fastest)}/km.{' '}
            {query.noHr
              ? 'HR tidak tersedia, sehingga hubungan pace dan HR belum bisa dievaluasi.'
              : `HR rata-rata split pertama ${run.hr[0]} bpm dan split terakhir ${run.hr.at(-1)} bpm. Ini adalah pengamatan angka, belum kesimpulan penyebabnya.`}
          </p>
          <p className="mt-3 text-[14px] text-ws-text-muted">
            Coach produksi mempertimbangkan elevasi, jeda, kualitas sensor, cuaca jika tersedia, jenis sesi, dan
            baseline. Perubahan HR tidak otomatis berarti kurang pulih.
          </p>
          <div className="mt-4">
            <Pill tone="warning">Belum ada kesimpulan kondisi tubuh</Pill>
          </div>
        </Card>
        <Card>
          <Eyebrow>LATIHAN BERIKUTNYA · ILUSTRASI</Eyebrow>
          <h2 className="font-heading text-[22px] font-extrabold tracking-[-0.03em]">Easy run · total 6 km</h2>
          <p className="mt-3 text-[14px] text-ws-text-muted">
            Contoh format rencana dari coach. Angka di bawah tidak dihitung dari data tubuhmu.
          </p>
          <div className={table.wrap}>
            <table className={`${table.table} !min-w-0`}>
              <thead>
                <tr>
                  <th className={table.th}>Bagian</th>
                  <th className={table.th}>Target contoh</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ['Pemanasan · 1 km', 'Pace 7:30–8:00 /km'],
                  ['Utama · 4 km', 'Pace 7:00–7:30 /km'],
                  ['Pendinginan · 1 km', 'Pace 7:30–8:00 /km'],
                  [
                    'HR utama',
                    query.noHr
                      ? 'Tidak diterbitkan: HR belum tersedia'
                      : '135–148 bpm · rentang fiktif, bukan zona pengguna',
                  ],
                ].map(([part, target]) => (
                  <tr key={part}>
                    <td className={table.td}>{part}</td>
                    <td className={table.td}>{target}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Note>
            Rentang HR hanya diterbitkan setelah profil zona tervalidasi. Pemulihan dapat menunda atau mengganti sesi.
          </Note>
        </Card>
      </div>

      <p className="mt-6 text-[14px]">
        Ingin membandingkan dengan sesi lain?{' '}
        <Link href={routes.history} className={textLink}>
          Buka riwayat latihan
        </Link>
      </p>
    </>
  )
}
