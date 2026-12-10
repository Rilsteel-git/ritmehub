'use client'

import { useState, type ReactNode } from 'react'
import { loginHref, workspaceScreens } from '@/features/auth/links'
import { previewChat, previewHistory, previewMetrics, previewPlan, previewWeek } from '../preview-data'
import Reveal from './Reveal'
import SectionHeading from './SectionHeading'

/** Workspace palette (public/legacy/tokens.css), so the preview matches the real dashboard. */
const WS = {
  bg: 'bg-[#f3f4f1]',
  sidebar: 'bg-[#191e1b]',
  green: 'text-[#4c6d60]',
  line: 'border-[#d8ded8]',
}

type View = 'today' | 'history' | 'plan' | 'coach'

const NAV: { key: View; label: string; icon: string }[] = [
  { key: 'today', label: 'Hari ini', icon: 'm3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z' },
  { key: 'history', label: 'Riwayat latihan', icon: 'M3 4v6h6M3.5 10a9 9 0 1 1 1.2 8M12 7v5l3 2' },
  { key: 'plan', label: 'Rencana latihan', icon: 'M3 5h18v16H3ZM16 3v4M8 3v4M3 11h18' },
  { key: 'coach', label: 'Coach pribadi', icon: 'm12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5Z' },
]

function Icon({ d, className = 'size-[18px]' }: { d: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <path d={d} />
    </svg>
  )
}

function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-[18px] border ${WS.line} bg-white p-5 ${className}`}>{children}</div>
}

function Readiness({ score }: { score: number }) {
  const circumference = 2 * Math.PI * 42
  return (
    <svg viewBox="0 0 100 100" className="size-28" role="img" aria-label={`Skor kesiapan ${score} dari 100`}>
      <circle cx="50" cy="50" r="42" fill="none" stroke="#e7ebe5" strokeWidth="8" />
      <circle
        cx="50"
        cy="50"
        r="42"
        fill="none"
        stroke="#4c6d60"
        strokeWidth="8"
        strokeLinecap="round"
        strokeDasharray={`${(circumference * score) / 100} ${circumference}`}
        transform="rotate(-90 50 50)"
      />
      <circle
        cx="50"
        cy="50"
        r="42"
        fill="none"
        stroke="#fc602f"
        strokeWidth="8"
        strokeLinecap="round"
        strokeDasharray={`${circumference * 0.12} ${circumference}`}
        strokeDashoffset={-(circumference * (score - 12)) / 100}
        transform="rotate(-90 50 50)"
      />
      <text x="50" y="52" textAnchor="middle" className="fill-[#161c1a] font-heading text-[26px] font-extrabold">
        {score}
      </text>
      <text x="50" y="66" textAnchor="middle" className="fill-[#5c6661] font-mono text-[6px]">
        / 100
      </text>
    </svg>
  )
}

function TodayView() {
  const max = Math.max(...previewWeek.map(day => day.km))
  return (
    <>
      <span className="font-mono text-[10px] tracking-[1.5px] text-[#5c6661]">KAMIS, 10 DESEMBER 2026</span>
      <h3 className="mt-2 font-heading text-[clamp(24px,2.4vw,34px)] leading-[1.05] font-extrabold tracking-[-0.04em]">
        Latihan terarah.
        <br />
        <span className={WS.green}>Progres terukur.</span>
      </h3>

      <div className="mt-5 grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <div className="rounded-[20px] bg-[#191e1b] p-5 text-white sm:p-6">
          <span className="flex items-center gap-2 font-mono text-[9px] tracking-[1.5px] text-[#fc602f]">
            <Icon d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5Z" className="size-3.5" />
            SARAN COACH HARI INI
          </span>
          <h4 className="mt-3 font-heading text-[clamp(22px,2vw,30px)] leading-[1.05] font-extrabold tracking-[-0.04em]">
            Jaga ritme.
            <br />
            <span className="text-[#fc602f]">Beri ruang untuk pulih.</span>
          </h4>
          <p className="mt-3 max-w-[420px] text-[13px] leading-relaxed text-white/70">
            Sesi ringan hari ini membantu tubuh menyerap interval kemarin, tanpa kehilangan konsistensi.
          </p>
          <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3 border-t border-white/10 pt-4">
            <div>
              <strong className="font-heading text-[22px] font-extrabold">
                6 <small className="text-[12px]">km</small>
              </strong>
              <small className="block text-[11px] text-white/60">Total jarak</small>
            </div>
            <div className="border-l border-white/10 pl-6">
              <strong className="font-heading text-[22px] font-extrabold">7:00–7:30</strong>
              <small className="block text-[11px] text-white/60">Pace utama / km</small>
            </div>
          </div>
          <span className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#fc602f] px-4 py-2.5 text-[12px] font-semibold text-[#181a16]">
            Lihat evaluasi sesi
            <Icon d="M3 12h4l3-8 4 16 3-8h4" className="size-3.5" />
          </span>
        </div>

        <Card className="flex flex-col items-center text-center">
          <div className="flex w-full items-center justify-between">
            <strong className="text-[14px]">Kesiapan latihan</strong>
            <span className={`rounded-md border ${WS.line} px-2 py-0.5 font-mono text-[9px] text-[#5c6661]`}>BAIK</span>
          </div>
          <div className="my-3">
            <Readiness score={78} />
          </div>
          <strong className="text-[13px]">Siap untuk sesi ringan</strong>
          <p className="mt-1 text-[12px] leading-relaxed text-[#5c6661]">
            Tidur cukup, HRV stabil, beban pekan sedang.
          </p>
        </Card>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2.5 sm:gap-3 xl:grid-cols-4">
        {previewMetrics.map(metric => (
          <Card key={metric.label} className="!p-4">
            <div className="flex items-start justify-between text-[12px] text-[#5c6661]">
              {metric.label}
              <span className={`grid size-7 place-items-center rounded-lg border ${WS.line}`}>
                <Icon d={metric.icon} className="size-3.5" />
              </span>
            </div>
            <strong className="mt-2 block font-heading text-[22px] font-extrabold tracking-[-0.03em] sm:text-[26px]">
              {metric.value} <small className="text-[12px] font-semibold">{metric.unit}</small>
            </strong>
            <span className="text-[11px] text-[#5c6661]">{metric.note}</span>
          </Card>
        ))}
      </div>

      <Card className="mt-3 hidden md:block">
        <div className="flex items-center justify-between">
          <div>
            <strong className="text-[14px]">Konsistensi minggu ini</strong>
            <p className="text-[11px] text-[#5c6661]">7–13 Desember · jarak per hari</p>
          </div>
          <span className={`text-[12px] font-semibold ${WS.green} underline underline-offset-4`}>Lihat riwayat</span>
        </div>
        <div className="mt-4 flex h-24 items-end gap-3">
          {previewWeek.map((day, index) => (
            <div key={index} className="flex flex-1 flex-col items-center gap-1.5">
              <i
                className={`block w-full max-w-10 rounded-md ${day.km ? 'bg-[#4c6d60]' : 'bg-[#e7ebe5]'}`}
                style={{ height: day.km ? `${(day.km / max) * 72}px` : '4px' }}
              />
              <span className="font-mono text-[10px] text-[#5c6661]">{day.day}</span>
            </div>
          ))}
        </div>
      </Card>
    </>
  )
}

function HistoryView() {
  return (
    <>
      <h3 className="font-heading text-[clamp(22px,2.2vw,30px)] font-extrabold tracking-[-0.04em]">Riwayat latihan</h3>
      <p className="mt-1 text-[13px] text-[#5c6661]">Lima sesi terakhir dari semua olahraga.</p>
      <Card className="mt-5 overflow-x-auto !p-0">
        <table className="w-full min-w-[520px] text-left text-[13px]">
          <thead className="bg-[#f8faf8] text-[10px] tracking-[0.5px] text-[#5c6661] uppercase">
            <tr>
              {['Tanggal', 'Olahraga', 'Jarak', 'Durasi', 'HR rata-rata'].map(head => (
                <th key={head} className="px-5 py-3 font-medium">
                  {head}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {previewHistory.map(row => (
              <tr key={row.date} className={`border-t ${WS.line}`}>
                <td className="px-5 py-3.5">{row.date}</td>
                <td className="px-5 py-3.5 font-semibold">{row.sport}</td>
                <td className="px-5 py-3.5 tabular-nums">{row.distance}</td>
                <td className="px-5 py-3.5 tabular-nums">{row.duration}</td>
                <td className="px-5 py-3.5 tabular-nums">{row.hr}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </>
  )
}

function PlanView() {
  return (
    <>
      <h3 className="font-heading text-[clamp(22px,2.2vw,30px)] font-extrabold tracking-[-0.04em]">Rencana latihan</h3>
      <p className="mt-1 text-[13px] text-[#5c6661]">Menuju 10K · 6 pekan lagi.</p>
      <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4 xl:grid-cols-7">
        {previewPlan.map((day, index) => (
          <div
            key={day.day}
            className={`min-h-28 rounded-2xl border p-3.5 ${
              index === 2 ? 'border-2 border-[#4c6d60] bg-[#e7f3ec]' : `${WS.line} bg-white`
            }`}
          >
            <small className="font-mono text-[10px] text-[#5c6661] uppercase">{day.day}</small>
            <strong className="mt-2 block text-[14px]">{day.title}</strong>
            <span className="mt-1 block text-[12px] text-[#5c6661]">{day.detail}</span>
          </div>
        ))}
      </div>
    </>
  )
}

function CoachView() {
  return (
    <>
      <h3 className="font-heading text-[clamp(22px,2.2vw,30px)] font-extrabold tracking-[-0.04em]">Coach pribadi</h3>
      <div className="mt-5 flex max-w-[640px] flex-col gap-3">
        {previewChat.map(message => (
          <div
            key={message.text}
            className={`max-w-[88%] rounded-[18px] border p-4 text-[14px] leading-relaxed ${
              message.from === 'user' ? 'self-end border-[#191e1b] bg-[#191e1b] text-white' : `${WS.line} bg-white`
            }`}
          >
            <small
              className={`mb-1.5 block font-mono text-[9px] tracking-[1px] ${message.from === 'user' ? 'text-[#fc602f]' : WS.green}`}
            >
              {message.from === 'user' ? 'KAMU' : 'RITME COACH'}
            </small>
            {message.text}
          </div>
        ))}
      </div>
    </>
  )
}

const VIEWS: Record<View, () => ReactNode> = {
  today: TodayView,
  history: HistoryView,
  plan: PlanView,
  coach: CoachView,
}

/** Interactive replica of the workspace dashboard, filled with dummy data. */
export default function ProductPreview() {
  const [view, setView] = useState<View>('today')
  const Current = VIEWS[view]
  const label = NAV.find(item => item.key === view)?.label

  return (
    <section id="preview" className="mx-auto max-w-[1680px] px-[clamp(22px,4.2vw,76px)] py-[clamp(72px,8vw,120px)]">
      <SectionHeading
        eyebrow="INTIP RUANG PRIBADIMU"
        title={
          <>
            Dari data,
            <br />
            jadi lebih paham.
          </>
        }
        aside="Ringkasan latihan, pemulihan, dan saran berikutnya dalam satu layar. Coba pilih menunya untuk melihat isinya."
      />

      <Reveal className="mt-12 overflow-hidden rounded-[22px] bg-[#191e1b] p-1.5 shadow-[0_40px_90px_#12171426]">
        <div className="flex items-center gap-4 px-4 py-2.5">
          <span className="flex gap-1.5" aria-hidden="true">
            <i className="size-2.5 rounded-full bg-white/20" />
            <i className="size-2.5 rounded-full bg-white/20" />
            <i className="size-2.5 rounded-full bg-white/20" />
          </span>
          <span className="mx-auto rounded-full bg-white/8 px-4 py-1 font-mono text-[10px] text-white/50">
            ritme / workspace
          </span>
        </div>

        <div
          className={`grid overflow-hidden rounded-[20px] ${WS.bg} text-[#161c1a] grid-cols-1 md:grid-cols-[210px_minmax(0,1fr)]`}
        >
          <aside className={`${WS.sidebar} flex min-w-0 flex-col gap-5 p-2 text-[#c4cec6] md:min-h-[600px] md:p-5`}>
            <div className="hidden items-center gap-2.5 text-white md:flex">
              <span className="grid size-9 place-items-center rounded-[11px] bg-[#fc602f] font-heading text-[22px] font-extrabold tracking-[-1.5px] text-[#181a16]">
                r.
              </span>
              <span>
                <strong className="block font-heading text-[22px] leading-none font-extrabold tracking-[-1px]">
                  ritme.
                </strong>
                <small className="font-mono text-[7px] tracking-[1.2px] text-[#b9cdca]">YOUR PERSONAL RHYTHM</small>
              </span>
            </div>
            <span className="hidden font-mono text-[9px] tracking-[1.6px] text-[#a6bfba] md:block">
              PERSONAL WORKSPACE
            </span>
            <div
              role="group"
              aria-label="Menu contoh dashboard"
              className="flex gap-1 overflow-x-auto [scrollbar-width:none] md:flex-col"
            >
              {NAV.map(item => (
                <button
                  key={item.key}
                  type="button"
                  aria-pressed={item.key === view}
                  onClick={() => setView(item.key)}
                  className="flex shrink-0 items-center gap-2 rounded-[10px] px-3 py-2 text-left text-[12px] md:gap-3 md:px-3.5 md:py-2.5 md:text-[13px] transition-colors hover:bg-[#1b3b3d] hover:text-white aria-pressed:bg-[#fc602f] aria-pressed:font-bold aria-pressed:text-[#181a16]"
                >
                  <Icon d={item.icon} />
                  {item.label}
                </button>
              ))}
            </div>
            <p className="mt-auto hidden font-heading text-[15px] leading-relaxed font-semibold text-[#e7efeb] md:block">
              Lebih paham datamu.
              <br />
              Lebih terarah langkahmu.
            </p>
          </aside>

          <div className="min-w-0">
            <div
              className={`flex h-12 items-center justify-between gap-3 border-b ${WS.line} bg-white/85 px-4 md:h-14 md:px-5`}
            >
              <span className="text-[12px] text-[#5c6661]">Workspace / {label}</span>
              <div className="flex items-center gap-2.5">
                <span
                  className={`hidden items-center gap-1.5 rounded-xl border ${WS.line} bg-white px-3 py-1.5 text-[12px] font-semibold sm:flex`}
                >
                  <Icon
                    d="M20 7v5h-5M4 17v-5h5M19 11a7 7 0 0 0-12-5L4 9M5 13a7 7 0 0 0 12 5l3-3"
                    className="size-3.5"
                  />
                  Sinkronkan
                </span>
                <span className="grid size-8 place-items-center rounded-full bg-[#191e1b] text-[11px] font-bold text-white">
                  R
                </span>
              </div>
            </div>
            <div key={view} className="min-w-0 animate-fade-swap p-4 sm:p-7">
              <Current />
            </div>
          </div>
        </div>
      </Reveal>

      <Reveal className="mt-6 flex justify-end">
        <a
          href={loginHref(workspaceScreens.dashboard)}
          className="group inline-flex items-center gap-3 border-b-2 border-ink pb-1 text-[15px] font-semibold"
        >
          Eksplorasi aplikasi
          <span
            aria-hidden="true"
            className="size-2 rounded-full bg-orange transition-transform group-hover:translate-x-1"
          />
        </a>
      </Reveal>
    </section>
  )
}
