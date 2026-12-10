import type { Metadata } from 'next'
import Link from 'next/link'
import { buttonClass, Card, CardHead, EmptyState, Note, PageIntro, twoCols } from '@/features/workspace/components/ui'
import { routes } from '@/features/workspace/nav'
import { requireWorkspace } from '@/features/workspace/server/guard'

export const metadata: Metadata = { title: 'My Profile' }

const DETAILS = [
  ['Sumber identitas', 'Akun Ritme · bukan akun Garmin'],
  ['Akun Garmin', 'Belum terhubung'],
  ['Olahraga dari riwayat', 'Belum tersedia dari Garmin'],
  ['Sinkronisasi terakhir', 'Belum pernah'],
]

/** Read-only: identity and devices come from the connected sources, never from a form here. */
export default async function ProfilePage() {
  await requireWorkspace(routes.profile)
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
              <p className="text-[14px] text-ws-text-muted">Profil Garmin belum tersinkron</p>
            </div>
          </div>
          <dl className="divide-y divide-ws-border border-y border-ws-border">
            {DETAILS.map(([term, value]) => (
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
          <EmptyState title="Belum ada perangkat dari Garmin">
            Setelah koneksi aktif, model dan informasi sinkronisasi yang disediakan API ditampilkan di sini.
          </EmptyState>
          <Link href={routes.settings} className={buttonClass('secondary')}>
            Buka Pengaturan
          </Link>
        </Card>
      </div>
    </>
  )
}
