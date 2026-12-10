import type { ReactNode } from 'react'
import Reveal from './Reveal'

type Props = { eyebrow: string; title: ReactNode; aside?: ReactNode; id?: string }

/** Section header: small label above a left-aligned heading, optional supporting text on the right. */
export default function SectionHeading({ eyebrow, title, aside, id }: Props) {
  return (
    <Reveal className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:items-end">
      <div>
        <span className="font-mono text-[11px] tracking-[1px] text-muted">{eyebrow}</span>
        <h2
          id={id}
          className="mt-4 max-w-[900px] font-heading text-[clamp(34px,3.6vw,56px)] leading-[1.02] font-bold tracking-[-0.045em]"
        >
          {title}
        </h2>
      </div>
      {aside && <p className="max-w-[400px] text-[15px] leading-relaxed text-ink/75 lg:justify-self-end">{aside}</p>}
    </Reveal>
  )
}
