import { loginHref } from '@/features/auth/links'
import Reveal from './Reveal'

export default function Closing() {
  return (
    <section className="mx-auto max-w-[1680px] px-[clamp(22px,4.2vw,76px)] pb-[clamp(60px,7vw,110px)]">
      <Reveal className="rounded-[30px] bg-ink px-[clamp(24px,5vw,80px)] py-[clamp(52px,6vw,96px)] text-white">
        <div className="grid gap-10 lg:grid-cols-[1.5fr_1fr] lg:items-end">
          <div>
            <span className="font-mono text-[11px] tracking-[1px] text-white/60">YOUR PERSONAL RHYTHM</span>
            <h2 className="mt-5 font-heading text-[clamp(40px,4.8vw,76px)] leading-[0.98] font-extrabold tracking-[-0.055em]">
              Setiap orang
              <br />
              punya <span className="text-orange">ritmenya.</span>
            </h2>
            <p className="mt-6 text-[16px] text-white/70">Mulai dengan memahami aktivitasmu sendiri.</p>
          </div>
          <div className="flex flex-col items-start gap-3 lg:items-end">
            <a
              href={loginHref()}
              className="inline-flex min-h-14 items-center rounded-full bg-orange px-8 text-[15px] font-semibold text-ink transition-all hover:-translate-y-0.5 hover:bg-orange-soft"
            >
              Buka aplikasi
            </a>
            <a
              href={`/register?next=${encodeURIComponent('/workspace')}`}
              className="text-[13px] text-white/60 underline-offset-4 hover:text-white hover:underline"
            >
              Belum punya akun? Daftar
            </a>
          </div>
        </div>
      </Reveal>
    </section>
  )
}
