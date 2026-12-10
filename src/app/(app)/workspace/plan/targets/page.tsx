import type { Metadata } from 'next'
import PlanTabs from '@/features/workspace/components/PlanTabs'
import TargetForm from '@/features/workspace/components/TargetForm'
import { Card, Eyebrow, Note, PageIntro } from '@/features/workspace/components/ui'
import { routes } from '@/features/workspace/nav'
import { readTargets } from '@/features/workspace/server/goals-store'
import { requireWorkspace } from '@/features/workspace/server/guard'

export const metadata: Metadata = { title: 'Target & event' }
export const maxDuration = 60

export default async function TargetsPage() {
  await requireWorkspace(routes.targets)
  const { profile } = await readTargets()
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
    </>
  )
}
