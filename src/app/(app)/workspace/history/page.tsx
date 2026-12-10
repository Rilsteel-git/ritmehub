import type { Metadata } from 'next'
import Link from 'next/link'
import HistoryFilter from '@/features/workspace/components/HistoryFilter'
import { Card, CardHead, EmptyState, Note, Notice, PageIntro, Pill, table } from '@/features/workspace/components/ui'
import { runFixtures } from '@/features/workspace/data/runs'
import { historySummary, parseHistoryQuery, runsInRange } from '@/features/workspace/history'
import { routes } from '@/features/workspace/nav'
import { fmtDuration, fmtPace, runTotals } from '@/features/workspace/run-stats'
import { requireWorkspace } from '@/features/workspace/server/guard'

export const metadata: Metadata = { title: 'Riwayat latihan' }

export default async function HistoryPage({ searchParams }: PageProps<'/workspace/history'>) {
  await requireWorkspace(routes.history)
  const { query, bounds, error } = parseHistoryQuery(await searchParams)
  const runs = runsInRange(runFixtures, bounds)
  const total = historySummary(runs)

  return (
    <>
      <PageIntro
        eyebrow="RIWAYAT LATIHAN"
        title="Lihat progres dari waktu ke waktu."
        description="Pilih tanggal dan periode, lalu buka sesi untuk melihat analisis lengkap."
      />
      {error && <Notice tone="error">{error} Menampilkan periode bawaan.</Notice>}

      <Card>
        <CardHead title="Progres dalam rentang pilihanmu." aside={<Pill>Data contoh · Desember 2026</Pill>} />
        {/* Keyed so the inputs reset to the applied filter after each navigation. */}
        <HistoryFilter key={JSON.stringify(query)} query={query} />

        <p aria-live="polite" className="mt-2 text-[14px]">
          <strong>
            {bounds.from} sampai {bounds.to}
          </strong>{' '}
          · {runs.length} sesi ditemukan
        </p>

        <dl className="my-5 grid grid-cols-2 gap-5 border-y border-ws-border py-6 lg:grid-cols-4">
          {[
            ['Total jarak', total.distance.toFixed(1), 'km'],
            ['Jumlah sesi', String(total.count), ''],
            ['Hari dengan rekaman', String(total.days), ''],
            ['Pace rata-rata bergerak', fmtPace(total.pace), '/km'],
          ].map(([label, value, unit]) => (
            <div key={label}>
              <dt className="text-[12px] text-ws-text-muted">{label}</dt>
              <dd className="mt-2 font-heading text-[28px] leading-none font-extrabold">
                {value} {unit && <small className="font-body text-[12px] font-medium text-ws-text-muted">{unit}</small>}
              </dd>
            </div>
          ))}
        </dl>

        {runs.length ? (
          <div className={table.wrap}>
            <table className={table.table}>
              <caption className={table.caption}>Semua sesi dalam periode terpilih. Pilih sesi untuk detail.</caption>
              <thead>
                <tr>
                  {['Tanggal', 'Sesi', 'Jarak', 'Waktu bergerak', 'Pace /km', 'HR rata-rata'].map(head => (
                    <th key={head} scope="col" className={table.th}>
                      {head}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {runs.map(run => {
                  const t = runTotals(run)
                  return (
                    <tr key={run.id}>
                      <td className={table.td}>{run.date}</td>
                      <td className={table.td}>
                        <Link
                          href={`${routes.run}?session=${run.id}`}
                          className="font-semibold text-ws-green underline underline-offset-4"
                        >
                          {run.label}
                        </Link>
                      </td>
                      <td className={table.td}>{t.distance.toFixed(1)} km</td>
                      <td className={table.td}>{fmtDuration(t.seconds)}</td>
                      <td className={table.td}>{fmtPace(t.pace)}</td>
                      <td className={table.td}>{t.hr == null ? 'Belum tersedia' : `${t.hr} bpm`}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState title="Tidak ada sesi untuk rentang ini.">
            Coba pekan 7–13 Desember 2026 atau bulan Desember 2026. Status kelengkapan sinkronisasi ditampilkan sebelum
            menyimpulkan tidak ada aktivitas.
          </EmptyState>
        )}
        <Note>
          Angka hanya menjumlahkan rekaman yang tersedia, bukan membuktikan seluruh aktivitas periode itu lengkap. Hari
          tanpa rekaman tidak otomatis berarti istirahat.
        </Note>
      </Card>
    </>
  )
}
