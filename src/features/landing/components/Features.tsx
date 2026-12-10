import { features } from '../content'
import Reveal from './Reveal'
import SectionHeading from './SectionHeading'

export default function Features() {
  return (
    <section id="aktivitas" className="mx-auto max-w-[1680px] px-[clamp(22px,4.2vw,76px)] py-[clamp(72px,8vw,120px)]">
      <SectionHeading
        eyebrow="LEBIH DARI ANGKA"
        title={
          <>
            Olahragamu beragam.
            <br />
            <span className="text-muted">Konteksnya tetap utuh.</span>
          </>
        }
        aside="Dari sesi aktif sampai waktu untuk pulih, Ritme membantu membaca cerita di balik aktivitasmu."
      />

      <div className="mt-12 grid gap-4 md:grid-cols-3">
        {features.map((feature, index) => (
          <Reveal
            key={feature.title}
            as="article"
            delay={index * 90}
            className="group flex min-h-[300px] flex-col rounded-[22px] bg-snow p-7 transition-[translate,box-shadow] duration-500 hover:-translate-y-1.5 hover:shadow-[0_24px_60px_#12171414]"
          >
            <div className="grid size-14 place-items-center rounded-2xl bg-paper text-ink transition-colors duration-500 group-hover:bg-orange">
              <svg
                viewBox="0 0 32 32"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                aria-hidden="true"
                className="size-7"
              >
                <path d={feature.icon} />
              </svg>
            </div>
            <h3 className="mt-auto pt-14 font-heading text-[24px] font-bold tracking-[-0.035em]">{feature.title}</h3>
            <p className="mt-3 text-[15px] leading-relaxed text-ink/75">{feature.body}</p>
            <span className="mt-6 border-t border-line pt-4 font-mono text-[10px] tracking-[0.8px] text-muted">
              {feature.tag}
            </span>
          </Reveal>
        ))}
      </div>
      <Reveal as="p" className="mt-8 max-w-[640px] text-[13px] text-muted">
        Ketersediaan olahraga dan metrik mengikuti perangkat serta izin Garmin yang kamu berikan.
      </Reveal>
    </section>
  )
}
