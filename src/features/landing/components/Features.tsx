import { features } from '../content'
import Reveal from './Reveal'

export default function Features() {
  return (
    <section id="aktivitas" className="mx-auto max-w-[1680px] px-[clamp(22px,4.2vw,76px)] py-[clamp(80px,9vw,140px)]">
      <Reveal className="grid gap-6 lg:grid-cols-[1fr_1.2fr_1fr] lg:items-end">
        <span className="font-mono text-[11px] tracking-[1px]">LEBIH DARI ANGKA</span>
        <h2 className="font-heading text-[clamp(38px,4.6vw,70px)] leading-[1] font-bold tracking-[-0.05em]">
          Olahragamu beragam.
          <br />
          <span className="text-muted">Konteksnya tetap utuh.</span>
        </h2>
        <p className="max-w-[360px] text-[15px] leading-relaxed text-ink/80">
          Dari sesi aktif sampai waktu untuk pulih, Ritme membantu membaca cerita di balik aktivitasmu.
        </p>
      </Reveal>

      <div className="mt-14 grid gap-4 md:grid-cols-3">
        {features.map((feature, index) => (
          <Reveal
            key={feature.title}
            as="article"
            delay={index * 90}
            className="group flex min-h-[320px] flex-col rounded-[22px] bg-snow p-7 transition-[translate,box-shadow] duration-500 hover:-translate-y-1.5 hover:shadow-[0_24px_60px_#12171414]"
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
            <h3 className="mt-auto pt-16 font-heading text-[28px] font-bold tracking-[-0.04em]">{feature.title}</h3>
            <p className="mt-3 text-[15px] leading-relaxed text-ink/80">{feature.body}</p>
            <span className="mt-6 border-t border-line pt-4 font-mono text-[10px] tracking-[0.8px] text-muted">
              {feature.tag}
            </span>
          </Reveal>
        ))}
      </div>
      <Reveal as="p" className="mt-8 max-w-[640px] text-[13px] text-muted">
        Ketersediaan olahraga dan metrik mengikuti perangkat, izin, serta API Garmin yang digunakan. Tampilan saat ini
        memakai data contoh.
      </Reveal>
    </section>
  )
}
