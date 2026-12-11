import { redirect } from 'next/navigation'
import { routes } from '@/features/workspace/nav'

/** Riwayat latihan was merged into Aktivitas; old links and bookmarks land there. */
export default function HistoryPage() {
  redirect(routes.activities)
}
