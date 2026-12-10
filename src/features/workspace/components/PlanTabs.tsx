import Link from 'next/link'
import { routes } from '../nav'

const TABS = [
  { key: 'plan', href: routes.plan, label: 'Jadwal latihan' },
  { key: 'targets', href: routes.targets, label: 'Target & event' },
] as const

export default function PlanTabs({ active }: { active: (typeof TABS)[number]['key'] }) {
  return (
    <nav aria-label="Bagian Rencana Latihan" className="mb-8 flex gap-6 border-b border-ws-border">
      {TABS.map(tab => (
        <Link
          key={tab.key}
          href={tab.href}
          aria-current={tab.key === active ? 'page' : undefined}
          className="-mb-px border-b-2 border-transparent pb-3 text-[14px] text-ws-text-muted hover:text-ws-text aria-[current=page]:border-ws-accent aria-[current=page]:font-bold aria-[current=page]:text-ws-text"
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  )
}
