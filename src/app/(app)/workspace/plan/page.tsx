import type { Metadata } from 'next'
import Link from 'next/link'
import PlanTabs from '@/features/workspace/components/PlanTabs'
import { buttonClass, Card, Eyebrow, Note, Notice, PageIntro, Pill, twoCols } from '@/features/workspace/components/ui'
import { routes } from '@/features/workspace/nav'
import { togglePlanned } from '@/features/workspace/server/actions'
import { readDemoState } from '@/features/workspace/server/demo-store'
import { requireWorkspace } from '@/features/workspace/server/guard'

export const metadata: Metadata = { title: 'Rencana latihan' }

const DAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']
const SESSIONS = [
  'Easy run · 30 menit',
  'Mobilitas · 15 menit',
  'Check-in pemulihan',
  'Easy run · 35 menit',
  'Istirahat',
  'Long run · 60 menit',
  'Jalan santai · 20 menit',
]

export default async function PlanPage({ searchParams }: PageProps<'/workspace/plan'>) {
  await requireWorkspace(routes.plan)
  const { day } = await searchParams
  const parsed = Number(day)
  const selected = Number.isInteger(parsed) && parsed >= 1 && parsed <= 7 ? parsed - 1 : 2
  const { profile, planned } = await readDemoState()

  return (
    <>
      <PlanTabs active="plan" />
      <PageIntro
        eyebrow="RENCANA MINGGUAN"
        title="Konsisten, dengan ruang untuk pulih."
        description="Pekan 7–13 Desember 2026 · Jadwal ilustrasi, belum dipersonalisasi."
      />
      <Notice>
        Rencana demo belum memperhitungkan riwayat latihan, cedera, dan jarak event. Simpan targetmu untuk persiapan
        personalisasi.
      </Notice>

      <nav aria-label="Hari dalam pekan" className="my-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4 xl:grid-cols-7">
        {SESSIONS.map((session, i) => (
          <Link
            key={i}
            href={`${routes.plan}?day=${i + 1}`}
            scroll={false}
            aria-current={i === selected ? 'date' : undefined}
            className="min-h-[150px] rounded-2xl border border-ws-border bg-ws-surface px-3 py-4 shadow-card hover:border-[#91ac9e] aria-[current=date]:border-2 aria-[current=date]:border-ws-green aria-[current=date]:bg-ws-success-background aria-[current=date]:px-[11px] aria-[current=date]:py-[15px]"
          >
            <small className="font-mono text-[11px] font-medium uppercase">{DAYS[i]}</small>
            <strong className="mt-2 mb-3 block font-heading text-[26px] font-extrabold">{i + 7}</strong>
            <span className="block text-[12px] leading-normal">{session}</span>
          </Link>
        ))}
      </nav>

      <div className={twoCols}>
        <Card>
          <Pill>Sesi terpilih</Pill>
          <h2 className="mt-5 font-heading text-[24px] font-extrabold tracking-[-0.03em]">{SESSIONS[selected]}</h2>
          <p className="mt-3 text-[14px] text-ws-text-muted">
            Tujuan contoh: menjaga kebiasaan sambil memberi ruang pemulihan. Coach menjelaskan penyesuaian berdasarkan
            data terbaru; check-in hanya konteks tambahan opsional.
          </p>
          <form action={togglePlanned} className="mt-5">
            <button type="submit" className={buttonClass('primary')}>
              {planned ? 'Hapus penanda sesi' : 'Tandai sebagai rencana'}
            </button>
          </form>
          <Note>{planned ? 'Ada sesi yang ditandai di browser ini.' : 'Penanda hanya tersimpan di browser ini.'}</Note>
        </Card>
        <Card>
          <Eyebrow>EVENT BERIKUTNYA</Eyebrow>
          <h2 className="font-heading text-[24px] font-extrabold tracking-[-0.03em]">
            {profile.goal || 'Target pribadi'}
          </h2>
          <p className="mt-1 text-[14px] text-ws-text-muted">
            {profile.event || 'Tanggal belum ditentukan'} · {profile.sport}
          </p>
          <p className="mt-3 text-[14px]">
            Persiapan event akan mencakup fase latihan, evaluasi mingguan, pengurangan beban menjelang event, dan
            rencana hari-H sesuai konteksmu.
          </p>
          <Link href={routes.targets} className={buttonClass('secondary', 'mt-5')}>
            Atur target event
          </Link>
        </Card>
      </div>
    </>
  )
}
