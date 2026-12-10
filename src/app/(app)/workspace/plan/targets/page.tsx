import type { Metadata } from 'next'
import Link from 'next/link'
import PlanTabs from '@/features/workspace/components/PlanTabs'
import TargetForm from '@/features/workspace/components/TargetForm'
import { Card, CardHead, EmptyState, Eyebrow, Note, PageIntro, Pill } from '@/features/workspace/components/ui'
import { routes } from '@/features/workspace/nav'
import GoalMenu from '@/features/workspace/components/GoalMenu'
import { goalToProfile, readTargets } from '@/features/workspace/server/goals-store'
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

const PER_PAGE = 5

export default async function TargetsPage({ searchParams }: PageProps<'/workspace/plan/targets'>) {
  await requireWorkspace(routes.targets)
  const { profile, goals } = await readTargets()
  const { edit, page: pageParam } = await searchParams
  const editing = goals.find(g => g.id === edit) ?? null
  // The form starts empty for a new event; "Ubah" on a saved target fills it with that target instead.
  const formProfile = editing
    ? goalToProfile(profile, editing)
    : { ...profile, goal: '', eventName: '', event: '', finish: '', available: '' }
  // The active target first, then the newest; five per page.
  const sorted = [...goals].sort(
    (a, b) => Number(b.status === 'active') - Number(a.status === 'active') || b.created_at.localeCompare(a.created_at),
  )
  const pages = Math.max(1, Math.ceil(sorted.length / PER_PAGE))
  const requested = Number(Array.isArray(pageParam) ? pageParam[0] : pageParam)
  const page = Number.isInteger(requested) ? Math.min(pages, Math.max(1, requested)) : 1
  const visible = sorted.slice((page - 1) * PER_PAGE, page * PER_PAGE)
  const link = (target: { page?: number; edit?: string }) => {
    const query = new URLSearchParams()
    if ((target.page ?? 1) > 1) query.set('page', String(target.page))
    if (target.edit) query.set('edit', target.edit)
    return query.size ? `${routes.targets}?${query}` : routes.targets
  }
  return (
    <>
      <PlanTabs active="targets" />
      <PageIntro
        eyebrow="RENCANA LATIHAN / TARGET & EVENT"
        title="Tujuanmu menjadi arah latihan."
        description="Target bersifat opsional. Analisis tetap berjalan meski kamu belum punya event."
      />
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <Card>
          <Eyebrow>YANG PERLU KAMU TENTUKAN</Eyebrow>
          <h2 className="font-heading text-[24px] font-extrabold tracking-[-0.03em]">
            {editing ? 'Ubah target' : 'Target latihan'}
          </h2>
          {editing && (
            <p className="mt-1 text-[13px]">
              Kamu sedang mengubah {editing.event_name || editing.title}.{' '}
              <Link href={link({ page })} className="font-semibold underline underline-offset-4">
                Batal
              </Link>
            </p>
          )}
          <p className="mt-2 mb-6 text-[14px] text-ws-text-muted">
            Isi jika kamu sedang menyiapkan event. Data yang tersedia dari Garmin tidak perlu diisi ulang.
          </p>
          <TargetForm key={editing?.id ?? 'new'} profile={formProfile} goalId={editing?.id} />
          <Note>Bila target event juga tersedia lewat integrasi yang diizinkan, tampilkan untuk dikonfirmasi.</Note>
        </Card>
        <Card>
          <CardHead title="Riwayat event" kicker="Target yang pernah kamu simpan" />
          {goals.length ? (
            <ul className="divide-y divide-ws-border">
              {visible.map(goal => (
                <li key={goal.id} className="flex items-start justify-between gap-3 py-3 text-[14px]">
                  <div className="min-w-0">
                    <strong>{goal.event_name || goal.title}</strong>
                    {goal.status === 'active' && (
                      <span className="ml-2 align-middle">
                        <Pill>Aktif</Pill>
                      </span>
                    )}
                    <small className="block text-[12px] text-ws-text-muted">
                      {goal.event_name ? `${goal.title} · ` : ''}
                      {goal.event_date ? dateLabel(goal.event_date) : 'Tanpa tanggal'}
                      {goal.target_finish_s ? ` · target ${secondsToFinish(goal.target_finish_s)}` : ''} · disimpan{' '}
                      {stamp.format(new Date(goal.created_at))}
                    </small>
                  </div>
                  <GoalMenu
                    id={goal.id}
                    editHref={link({ page, edit: goal.id })}
                    label={goal.event_name || goal.title}
                  />
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title="Belum ada riwayat event.">
              Setiap kali kamu menyimpan target baru, target sebelumnya tersimpan di sini.
            </EmptyState>
          )}
          {pages > 1 && (
            <nav
              aria-label="Halaman riwayat event"
              className="mt-4 flex items-center justify-between gap-3 text-[13px]"
            >
              {page > 1 ? (
                <Link href={link({ page: page - 1 })} className="font-semibold underline underline-offset-4">
                  Sebelumnya
                </Link>
              ) : (
                <span className="text-ws-text-muted">Sebelumnya</span>
              )}
              <span className="text-ws-text-muted">
                {page} / {pages}
              </span>
              {page < pages ? (
                <Link href={link({ page: page + 1 })} className="font-semibold underline underline-offset-4">
                  Berikutnya
                </Link>
              ) : (
                <span className="text-ws-text-muted">Berikutnya</span>
              )}
            </nav>
          )}
        </Card>
      </div>
    </>
  )
}
