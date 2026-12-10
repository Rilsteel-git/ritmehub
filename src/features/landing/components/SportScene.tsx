'use client'

import { useEffect, useRef } from 'react'
import { SPORTS, sportExamples, type Sport } from '../content'
import { PLATFORM_MATRIX, scenes } from './scenes'

type Props = { sport: Sport; paused: boolean }

const FIGURE_SCALE = 'translate(356 240) scale(1.32) translate(-356 -240)'

/** Isometric platform whose surface and athlete change with the selected sport. */
export default function SportScene({ sport, paused }: Props) {
  const svgRef = useRef<SVGSVGElement>(null)
  const example = sportExamples[sport]

  useEffect(() => {
    const svg = svgRef.current
    if (!svg) return
    if (paused) svg.pauseAnimations()
    else svg.unpauseAnimations()
  }, [paused])

  return (
    <div className={`relative ${paused ? 'motion-paused' : ''}`}>
      <svg
        ref={svgRef}
        className="-mt-3 block w-full overflow-visible"
        viewBox="0 0 760 450"
        role="img"
        aria-label={`Ilustrasi animasi ${scenes[sport].label}. Data contoh, bukan aktivitas nyata.`}
      >
        <defs>
          <linearGradient id="rs-platform" x1="0" x2="0" y1="0" y2="1">
            <stop stopColor="#fff" />
            <stop offset="1" stopColor="#bfc5bc" />
          </linearGradient>
          <linearGradient id="rs-track" x1="0" x2="1">
            <stop stopColor="#f9865f" />
            <stop offset="1" stopColor="#fa5728" />
          </linearGradient>
          <linearGradient id="rs-field" x1="0" x2="1">
            <stop stopColor="#e8ece4" />
            <stop offset="1" stopColor="#c9d0c1" />
          </linearGradient>
          <linearGradient id="rs-water" x1="0" x2="1">
            <stop stopColor="#8cc6e6" />
            <stop offset="1" stopColor="#3f8fc0" />
          </linearGradient>
          <filter id="rs-shadow" x="-30%" y="-40%" width="160%" height="200%">
            <feGaussianBlur stdDeviation="15" />
          </filter>
        </defs>

        <ellipse cx="390" cy="345" rx="260" ry="42" fill="#828d7e" opacity=".17" filter="url(#rs-shadow)" />

        <g className="animate-float">
          <g transform={PLATFORM_MATRIX}>
            <rect x="-35" y="57" width="458" height="300" rx="140" fill="#adb5a8" />
            <rect x="-35" y="40" width="458" height="300" rx="140" fill="#c7cdc2" />
            <rect
              x="-35"
              y="24"
              width="458"
              height="300"
              rx="140"
              fill="url(#rs-platform)"
              stroke="#fff"
              strokeWidth="2"
            />
            <rect x="-35" y="9" width="458" height="300" rx="140" fill="#f8faf5" stroke="#fff" strokeWidth="2" />
          </g>

          {SPORTS.map(key => {
            const { Surface, Figure } = scenes[key]
            const active = key === sport
            return (
              <g
                key={key}
                aria-hidden="true"
                className="transition-[opacity,translate] duration-500 ease-out"
                style={{ opacity: active ? 1 : 0, translate: active ? '0 0' : '0 10px' }}
              >
                <g transform={PLATFORM_MATRIX}>
                  <Surface />
                </g>
                {/* Figures are drawn at ~1:1 with the platform; scale them up around the feet. */}
                <g transform={FIGURE_SCALE}>
                  <Figure />
                </g>
              </g>
            )
          })}

          <g transform="translate(574 99)">
            <path d="M0 0v104" stroke="#46554b" strokeWidth="3" />
            <path d="M1 0 39 12 1 26Z" fill="#fc602f" />
            <circle cy="104" r="7" fill="#b6bfb0" />
          </g>
          <g transform="translate(190 243)">
            <path d="M0 0v80" stroke="#46554b" strokeWidth="3" />
            <path d="M1 0 31 10 1 20Z" fill="#fc602f" />
            <circle cy="80" r="6" fill="#b6bfb0" />
          </g>
        </g>
      </svg>

      <div
        key={sport}
        className="absolute top-[14%] right-0 grid min-w-28 animate-float-tilt gap-1 rounded-2xl border border-white bg-snow/90 px-4 py-3 shadow-[0_10px_36px_#212e1e14] backdrop-blur sm:min-w-36 sm:px-5 sm:py-4"
      >
        <span className="font-mono text-[8px] tracking-wide text-muted sm:text-[9px]">{example.metricLabel}</span>
        <strong className="animate-fade-swap font-heading text-2xl font-extrabold tracking-tight sm:text-[33px] sm:leading-tight">
          {example.value} <small className="text-xs">{example.unit}</small>
        </strong>
        <span className="font-mono text-[7px] text-[#723c21] sm:text-[8px]">DATA CONTOH</span>
      </div>
    </div>
  )
}
