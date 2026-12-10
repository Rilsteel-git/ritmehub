import { highlights } from '../content'
import Reveal from './Reveal'

/** Dark strip under the hero: what Ritme covers, at a glance. */
export default function Highlights() {
  return (
    <section aria-label="Yang dibantu Ritme" className="bg-ink text-white">
      <div className="mx-auto grid max-w-[1680px] grid-cols-2 gap-px bg-white/10 lg:grid-cols-4">
        {highlights.map((item, index) => (
          <Reveal
            key={item.title}
            delay={index * 80}
            className="group flex items-center gap-4 bg-ink px-[clamp(20px,3vw,48px)] py-7"
          >
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-white/8 text-orange transition-colors duration-300 group-hover:bg-orange group-hover:text-ink">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="size-6"
              >
                <path d={item.icon} />
              </svg>
            </span>
            <span>
              <strong className="block font-heading text-[17px] font-bold tracking-[-0.02em]">{item.title}</strong>
              <span className="text-[13px] text-white/60">{item.body}</span>
            </span>
          </Reveal>
        ))}
      </div>
    </section>
  )
}
