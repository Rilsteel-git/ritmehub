import type { Metadata } from 'next'
import PlanTabs from '@/features/workspace/components/PlanTabs'
import TargetForm from '@/features/workspace/components/TargetForm'
import { Card, CardHead, EmptyState, Eyebrow, Note, PageIntro } from '@/features/workspace/components/ui'
import { routes } from '@/features/workspace/nav'
import { readTargets } from '@/features/workspace/server/goals-store'
import { secondsToFinish } from '@/features/workspace/targets'
import { requireWorkspace } from '@/features/workspace/server/guard'

export const metadata: Metadata = { title: 'Target & event' }
export const maxDuration = 60

const MONTHS = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
]
const dateLabel = (iso: string) => `${Number(iso.slice(8))} ${MONTHS[Number(iso.slice(5, 7)) - 1]} ${iso.slice(0, 4)}`
const stamp = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Asia/Bangkok',
})

export default async function TargetsPage() {
  await requireWorkspace(routes.targets)
  const { profile, goals } = await readTargets()
  const history = goals.filter(g => g.status === 'archived')
  return (
    <>
      <PlanTabs active="targets" />
      <PageIntro
        eyebrow="RENCANA LATIHAN / TARGET & EVENT"
        title="Tujuanmu menjadi arah latihan."
        description="Target bersifat opsional. Analisis tetap berjalan meski kamu belum punya event."
      />
      <Card className="max-w-[860px]">
        <Eyebrow>YANG PERLU KAMU TENTUKAN</Eyebrow>
        <h2 className="font-heading text-[24px] font-extrabold tracking-[-0.03em]">Target latihan</h2>
        <p className="mt-2 mb-6 text-[14px] text-ws-text-muted">
          Isi jika kamu sedang menyiapkan event. Data yang tersedia dari Garmin tidak perlu diisi ulang.
        </p>
        <TargetForm profile={profile} />
        <Note>Bila target event juga tersedia lewat integrasi yang diizinkan, tampilkan untuk dikonfirmasi.</Note>
      </Card>
      <Card className="mt-6 max-w-[860px]">
        <CardHead title="Riwayat event" kicker="Target yang pernah kamu simpan" />
        {history.length ? (
          <ul className="divide-y divide-ws-border">
            {history.slice(0, 8).map(goal => (
              <li key={goal.id} className="py-3 text-[14px]">
                <strong>{goal.event_name || goal.title}</strong>
                <small className="block text-[12px] text-ws-text-muted">
                  {goal.event_name ? `${goal.title} · ` : ''}
                  {goal.event_date ? dateLabel(goal.event_date) : 'Tanpa tanggal'}
                  {goal.target_finish_s ? ` · target ${secondsToFinish(goal.target_finish_s)}` : ''} · disimpan{' '}
                  {stamp.format(new Date(goal.created_at))}
                </small>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState title="Belum ada riwayat event.">
            Setiap kali kamu menyimpan target baru, target sebelumnya tersimpan di sini.
          </EmptyState>
        )}
      </Card>
    </>
  )
}
