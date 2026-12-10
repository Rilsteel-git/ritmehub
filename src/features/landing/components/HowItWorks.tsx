import { steps } from '../content'
import Reveal from './Reveal'
import SectionHeading from './SectionHeading'

export default function HowItWorks() {
  return (
    <section id="cara-kerja" className="mx-auto max-w-[1680px] px-[clamp(22px,4.2vw,76px)] py-[clamp(72px,8vw,120px)]">
      <SectionHeading
        eyebrow="SEDERHANA DARI AWAL"
        title={
          <>
            Kamu bergerak.
            <br />
            <span className="text-muted">Ritme membantu memahami.</span>
          </>
        }
      />

      <ol className="mt-12 grid gap-px overflow-hidden rounded-[22px] bg-line md:grid-cols-3">
        {steps.map((step, index) => (
          <Reveal
            as="li"
            key={step.title}
            delay={index * 110}
            className="group flex min-h-[260px] flex-col bg-paper p-7"
          >
            <span className="font-heading text-[52px] leading-none font-extrabold tracking-[-0.06em] text-ink/15 transition-colors duration-500 group-hover:text-orange">
              0{index + 1}
            </span>
            <h3 className="mt-auto font-heading text-[22px] font-bold tracking-[-0.03em]">{step.title}</h3>
            <p className="mt-3 text-[15px] leading-relaxed text-ink/75">{step.body}</p>
          </Reveal>
        ))}
      </ol>
    </section>
  )
}
