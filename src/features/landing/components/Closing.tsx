import { loginHref } from '@/features/auth/links'
import Reveal from './Reveal'

export default function Closing() {
  return (
    <section className="mx-auto max-w-[1680px] px-[clamp(22px,4.2vw,76px)] pb-[clamp(60px,7vw,110px)]">
      <Reveal className="relative overflow-hidden rounded-[30px] bg-ink px-[clamp(24px,5vw,80px)] py-[clamp(56px,7vw,110px)] text-white">
        <div
          aria-hidden="true"
          className="absolute -top-1/2 -right-1/4 size-[720px] rounded-full bg-[radial-gradient(circle,#fc602f_0%,#fc602f00_65%)] opacity-60"
        />
        <div className="relative grid gap-10 lg:grid-cols-[1.5fr_1fr] lg:items-end">
          <div>
            <span className="font-mono text-[11px] tracking-[1px] text-white/60">YOUR PERSONAL RHYTHM</span>
            <h2 className="mt-5 font-heading text-[clamp(44px,6vw,96px)] leading-[0.95] font-extrabold tracking-[-0.06em]">
              Setiap orang
              <br />
              punya <span className="text-orange">ritmenya.</span>
            </h2>
            <p className="mt-6 text-[16px] text-white/75">Mulai dengan memahami aktivitasmu sendiri.</p>
          </div>
          <div className="flex flex-col items-start gap-4 lg:items-end">
            <a
              href={loginHref()}
              className="inline-flex min-h-14 items-center rounded-full bg-orange px-8 text-[15px] font-semibold text-ink transition-all hover:-translate-y-0.5 hover:bg-orange-soft"
            >
              Buka aplikasi
            </a>
            <span className="font-mono text-[10px] text-white/50">PROTOTIPE · GARMIN & AI BELUM AKTIF</span>
          </div>
        </div>
      </Reveal>
    </section>
  )
}
