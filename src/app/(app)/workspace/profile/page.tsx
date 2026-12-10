import type { Metadata } from 'next'
import Link from 'next/link'
import { formatDay } from '@/features/garmin/format'
import { readGarminKey } from '@/features/garmin/key-store'
import { fetchProfileSettings, type GarminProfileSettings } from '@/features/garmin/personal-api'
import { garminState, listDaily } from '@/features/garmin/state'
import { buttonClass, Card, CardHead, EmptyState, Note, PageIntro, twoCols } from '@/features/workspace/components/ui'
import { routes } from '@/features/workspace/nav'
import { requireWorkspace } from '@/features/workspace/server/guard'

export const metadata: Metadata = { title: 'My Profile' }

const DAY_NAMES: Record<string, string> = {
  MONDAY: 'Senin',
  TUESDAY: 'Selasa',
  WEDNESDAY: 'Rabu',
  THURSDAY: 'Kamis',
  FRIDAY: 'Jumat',
  SATURDAY: 'Sabtu',
  SUNDAY: 'Minggu',
}
const dayName = (value: string) => DAY_NAMES[value.toUpperCase()] ?? value
const UNITS: Record<string, string> = { METRIC: 'Metrik (km)', STATUTE_US: 'Imperial (mil)' }

/** Read-only: identity and devices come from the connected sources, never from a form here. */
export default async function ProfilePage() {
  await requireWorkspace(routes.profile)
  const garmin = await garminState()
  const daily = garmin.connected ? await listDaily(garmin.supabase, garmin.userId) : []
  const key = garmin.connected ? await readGarminKey(garmin.supabase) : null
  let settings: GarminProfileSettings | null = null
  if (garmin.connected && key) {
    try {
      settings = await fetchProfileSettings(key)
    } catch (error) {
      console.error('Garmin profile failed:', error instanceof Error ? error.message : 'Unknown error')
    }
  }
  const lastSync = daily
    .map(row => row.synced_at)
    .sort()
    .at(-1)
  const details: [string, string][] = [
    ['Sumber identitas', 'Akun Ritme · bukan akun Garmin'],
    ['Akun Garmin', garmin.connected ? 'Terhubung' : 'Belum terhubung'],
    ...(garmin.connected
      ? ([
          ['Zona waktu', settings?.timeZone ?? 'Belum terbaca'],
          [
            'Satuan',
            settings?.measurementSystem
              ? (UNITS[settings.measurementSystem.toUpperCase()] ?? settings.measurementSystem)
              : 'Belum terbaca',
          ],
          [
            'Hari latihan pilihan',
            settings?.availableTrainingDays.length
              ? settings.availableTrainingDays.map(dayName).join(', ')
              : 'Belum diatur di Garmin',
          ],
          [
            'Data harian tersimpan',
            daily.length ? `${daily.length} hari (terbaru ${formatDay(daily[0].day)})` : 'Belum ada',
          ],
        ] as [string, string][])
      : []),
    [
      'Sinkronisasi terakhir',
      lastSync
        ? new Intl.DateTimeFormat('id-ID', {
            dateStyle: 'medium',
            timeStyle: 'short',
            timeZone: 'Asia/Bangkok',
          }).format(new Date(lastSync))
        : 'Belum pernah',
    ],
  ]
  return (
    <>
      <PageIntro
        eyebrow="MY PROFILE"
        title="Profil & perangkat"
        description="Informasi dari akun dan sumber data yang terhubung. Hanya untuk dilihat."
      />
      <div className={twoCols}>
        <Card>
          <div className="mb-6 flex items-center gap-4">
            <span
              aria-hidden="true"
              className="grid size-16 place-items-center rounded-full bg-ws-primary font-heading text-[24px] font-extrabold text-white"
            >
              G
            </span>
            <div>
              <h2 className="font-heading text-[22px] font-extrabold">Pengguna Ritme</h2>
              <p className="text-[14px] text-ws-text-muted">
                {garmin.connected ? 'Garmin terhubung' : 'Profil Garmin belum tersinkron'}
              </p>
            </div>
          </div>
          <dl className="divide-y divide-ws-border border-y border-ws-border">
            {details.map(([term, value]) => (
              <div key={term} className="flex flex-wrap justify-between gap-2 py-3.5 text-[14px]">
                <dt className="text-ws-text-muted">{term}</dt>
                <dd className="font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
          <Note>Nama dan identitas hanya ditampilkan jika sumber akun mengizinkan. Tidak ada form edit profil.</Note>
        </Card>
        <Card>
          <CardHead title="Perangkat terhubung" />
          <EmptyState title="Perangkat belum tersedia dari API">
            {garmin.connected
              ? 'Personal API Garmin tidak mengirim model perangkat, jadi tidak ada yang ditampilkan di sini.'
              : 'Setelah koneksi aktif, informasi yang disediakan API ditampilkan di sini.'}
          </EmptyState>
          <Link href={routes.settings} className={buttonClass('secondary')}>
            Buka Pengaturan
          </Link>
        </Card>
      </div>
    </>
  )
}
