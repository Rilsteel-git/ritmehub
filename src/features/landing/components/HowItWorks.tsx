import { steps } from '../content'
import Reveal from './Reveal'

export default function HowItWorks() {
  return (
    <section id="cara-kerja" className="mx-auto max-w-[1680px] px-[clamp(22px,4.2vw,76px)] py-[clamp(80px,9vw,140px)]">
      <Reveal className="grid gap-6 lg:grid-cols-[1fr_2fr]">
        <span className="font-mono text-[11px] tracking-[1px]">SEDERHANA DARI AWAL</span>
        <h2 className="font-heading text-[clamp(38px,4.6vw,70px)] leading-[1] font-bold tracking-[-0.05em]">
          Kamu bergerak.
          <br />
          <span className="text-muted">Ritme membantu memahami.</span>
        </h2>
      </Reveal>

      <ol className="mt-14 grid gap-px overflow-hidden rounded-[22px] bg-line md:grid-cols-3">
        {steps.map((step, index) => (
          <Reveal
            as="li"
            key={step.title}
            delay={index * 110}
            className="group flex min-h-[280px] flex-col bg-paper p-7"
          >
            <span className="font-heading text-[64px] leading-none font-extrabold tracking-[-0.06em] text-ink/15 transition-colors duration-500 group-hover:text-orange">
              0{index + 1}
            </span>
            <h3 className="mt-auto font-heading text-[24px] font-bold tracking-[-0.03em]">{step.title}</h3>
            <p className="mt-3 text-[15px] leading-relaxed text-ink/80">{step.body}</p>
          </Reveal>
        ))}
      </ol>
    </section>
  )
}
