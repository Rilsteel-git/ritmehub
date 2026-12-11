import type { Metadata } from 'next'
import Link from 'next/link'
import { garminState } from '@/features/garmin/state'
import { Card, EmptyState, PageIntro, textLink } from '@/features/workspace/components/ui'
import { routes } from '@/features/workspace/nav'
import { requireWorkspace } from '@/features/workspace/server/guard'

export const metadata: Metadata = { title: 'Analisis lari' }

export default async function RunPage() {
  await requireWorkspace(routes.run)
  const { connected } = await garminState()
  return (
    <>
      <PageIntro
        eyebrow="ANALISIS LARI"
        title="Setiap kilometer punya cerita."
        description="Pace dan HR per kilometer dari sesi lari yang tersinkron dari Garmin."
      />
      <Card>
        <EmptyState title="Belum ada sesi lari.">
          {connected
            ? 'Analisis per kilometer muncul setelah ada aktivitas lari di akun Garmin-mu dan detailnya tersinkron.'
            : 'Hubungkan Garmin di Pengaturan, lalu sinkronkan. Analisis per kilometer muncul setelah ada aktivitas lari.'}
        </EmptyState>
        <Link href={connected ? routes.activities : routes.settings} className={`text-[14px] ${textLink}`}>
          {connected ? 'Lihat aktivitas Garmin' : 'Buka Pengaturan'}
        </Link>
      </Card>
    </>
  )
}
