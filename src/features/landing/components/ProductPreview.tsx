'use client'

import { useState } from 'react'
import { loginHref, workspaceScreens } from '@/features/auth/links'
import { previewExamples, type PreviewKey } from '../content'
import Reveal from './Reveal'

const KEYS = Object.keys(previewExamples) as PreviewKey[]

/** Interactive mock of the workspace with synthetic data. */
export default function ProductPreview() {
  const [key, setKey] = useState<PreviewKey>('activity')
  const data = previewExamples[key]

  return (
    <section id="preview" className="mx-auto max-w-[1680px] px-[clamp(22px,4.2vw,76px)] py-[clamp(80px,9vw,140px)]">
      <Reveal className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <span className="font-mono text-[11px] tracking-[1px]">INTIP RUANG PRIBADIMU</span>
          <h2 className="mt-4 font-heading text-[clamp(38px,4.6vw,70px)] leading-[1] font-bold tracking-[-0.05em]">
            Dari data,
            <br />
            jadi lebih paham.
          </h2>
        </div>
        <p className="max-w-[380px] text-[15px] leading-relaxed text-ink/80">
          Eksplorasi alur Ritme sebelum integrasi nyata. Semua angka dan saran di sini adalah ilustrasi.
        </p>
      </Reveal>

      <Reveal className="mt-12 overflow-hidden rounded-[26px] bg-ink p-2 shadow-[0_40px_90px_#12171426]">
        <div className="flex items-center justify-between gap-4 px-4 py-3 font-mono text-[10px] text-white/70">
          <span className="flex gap-1.5" aria-hidden="true">
            <i className="size-2.5 rounded-full bg-white/25" />
            <i className="size-2.5 rounded-full bg-white/25" />
            <i className="size-2.5 rounded-full bg-orange" />
          </span>
          <span className="hidden sm:inline">RITME / PERSONAL WORKSPACE</span>
          <span className="rounded-full bg-orange px-2 py-0.5 text-ink">DATA DEMO</span>
        </div>

        <div className="grid overflow-hidden rounded-[20px] bg-paper md:grid-cols-[200px_1fr]">
          <aside
            className="flex flex-col gap-6 bg-[#1b221d] p-5 text-white md:min-h-[520px]"
            aria-label="Bagian contoh dashboard"
          >
            <span className="grid size-9 place-items-center rounded-lg bg-orange font-heading text-xl font-extrabold text-ink">
              r.
            </span>
            <div role="group" aria-label="Pilih bagian preview" className="flex gap-1 md:flex-col">
              {KEYS.map(item => (
                <button
                  key={item}
                  type="button"
                  aria-pressed={item === key}
                  onClick={() => setKey(item)}
                  className="rounded-xl px-3.5 py-2.5 text-left text-[13px] text-white/70 transition-colors hover:bg-white/10 aria-pressed:bg-orange aria-pressed:font-semibold aria-pressed:text-ink"
                >
                  {previewExamples[item].tab}
                </button>
              ))}
            </div>
            <span className="mt-auto hidden font-mono text-[9px] leading-relaxed text-white/40 md:block">
              YOUR PERSONAL
              <br />
              RHYTHM
            </span>
          </aside>

          <div key={key} className="animate-fade-swap p-5 sm:p-8">
            <div className="flex flex-wrap justify-between gap-2 font-mono text-[10px] tracking-[0.6px] text-muted">
              <span>{data.kicker}</span>
              <span>GARMIN BELUM TERHUBUNG</span>
            </div>
            <h3 className="mt-4 font-heading text-[clamp(26px,2.6vw,38px)] font-bold tracking-[-0.04em]">
              {data.title}
            </h3>

            <div className="mt-6 grid grid-cols-3 gap-3">
              {data.stats.map(stat => (
                <div key={stat.label} className="rounded-2xl bg-snow p-4">
                  <span className="text-[12px] text-muted">{stat.label}</span>
                  <strong className="mt-1 block font-heading text-[clamp(20px,2vw,30px)] font-extrabold tracking-[-0.03em]">
                    {stat.value} {stat.unit && <small className="text-[12px] font-semibold">{stat.unit}</small>}
                  </strong>
                </div>
              ))}
            </div>

            <div className="mt-4 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
              <div className="rounded-2xl bg-snow p-5">
                <div className="flex justify-between text-[13px]">
                  <strong>{data.chart}</strong>
                  <span className="font-mono text-[9px] text-muted">ILUSTRASI</span>
                </div>
                <div
                  className="mt-5 flex h-40 items-end gap-1.5"
                  role="img"
                  aria-label={`${data.chart}, bukan data pengguna nyata.`}
                >
                  {data.bars.map((height, index) => (
                    <i
                      key={index}
                      className="flex-1 rounded-t-md bg-ink transition-[height] duration-700 ease-[cubic-bezier(.2,.8,.2,1)] even:bg-orange"
                      style={{ height: `${height}%` }}
                    />
                  ))}
                </div>
                <div className="mt-2 flex justify-between font-mono text-[9px] text-muted">
                  <span>{data.axis[0]}</span>
                  <span>{data.axis[1]}</span>
                </div>
              </div>
              <div className="flex flex-col rounded-2xl bg-ink p-5 text-white">
                <span className="font-mono text-[9px] tracking-[0.8px] text-white/60">RITME COACH / DEMO</span>
                <h4 className="mt-4 font-heading text-[22px] font-bold tracking-[-0.03em]">{data.coachTitle}</h4>
                <p className="mt-3 text-[14px] leading-relaxed text-white/75">{data.coach}</p>
                <span className="mt-auto self-start rounded-full bg-orange px-2.5 py-1 pt-1 font-mono text-[9px] text-ink">
                  AI BELUM AKTIF
                </span>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-[13px] text-muted">
              <span>{data.note}</span>
              <a
                href={loginHref(workspaceScreens.dashboard)}
                className="font-semibold text-ink underline underline-offset-4 hover:text-orange"
              >
                Eksplorasi aplikasi
              </a>
            </div>
            <p className="sr-only" role="status" aria-live="polite">
              {data.title} Semua data merupakan contoh.
            </p>
          </div>
        </div>
      </Reveal>
    </section>
  )
}
