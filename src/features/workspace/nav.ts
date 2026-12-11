import type { IconName } from './components/ui'

export const WORKSPACE = '/workspace'

export const routes = {
  dashboard: WORKSPACE,
  run: `${WORKSPACE}/run`,
  history: `${WORKSPACE}/history`,
  plan: `${WORKSPACE}/plan`,
  targets: `${WORKSPACE}/plan/targets`,
  coach: `${WORKSPACE}/coach`,
  activities: `${WORKSPACE}/activities`,
  settings: `${WORKSPACE}/settings`,
  profile: `${WORKSPACE}/profile`,
} as const

export const NAV_ITEMS: { href: string; label: string; icon: IconName }[] = [
  { href: routes.dashboard, label: 'Hari ini', icon: 'home' },
  // Phase 2: per-kilometer run analysis. The page is only a placeholder until split data is stored, so it stays out of the menu.
  // { href: routes.run, label: 'Analisis lari', icon: 'activity' },
  { href: routes.history, label: 'Riwayat latihan', icon: 'history' },
  { href: routes.plan, label: 'Rencana latihan', icon: 'calendar' },
  { href: routes.coach, label: 'Coach pribadi', icon: 'spark' },
  { href: routes.activities, label: 'Aktivitas Garmin', icon: 'layers' },
]

const TITLES: Record<string, string> = {
  [routes.dashboard]: 'Hari ini',
  [routes.run]: 'Analisis lari',
  [routes.history]: 'Riwayat latihan',
  [routes.plan]: 'Rencana latihan',
  [routes.targets]: 'Rencana latihan / Target & event',
  [routes.coach]: 'Coach pribadi',
  [routes.activities]: 'Aktivitas Garmin',
  [routes.settings]: 'Pengaturan',
  [routes.profile]: 'My Profile',
}

export function screenTitle(pathname: string) {
  return TITLES[pathname.replace(/\/$/, '')] ?? 'Hari ini'
}

/** The sidebar item that owns a path: the deepest matching prefix (Rencana owns its Target tab). */
export function activeNav(pathname: string) {
  return NAV_ITEMS.filter(item => pathname === item.href || pathname.startsWith(`${item.href}/`)).sort(
    (a, b) => b.href.length - a.href.length,
  )[0]?.href
}

/** Old hash links (/workspace#settings) mapped to their routes. */
export const LEGACY_HASHES: Record<string, string> = {
  dashboard: routes.dashboard,
  run: routes.run,
  history: routes.history,
  plan: routes.plan,
  targets: routes.targets,
  coach: routes.coach,
  settings: routes.settings,
  profile: routes.profile,
}
