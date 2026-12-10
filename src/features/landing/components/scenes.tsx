import type { ReactNode } from 'react'
import type { Sport } from '../content'

/**
 * Isometric sport scenes for the hero. Each scene has:
 *  - a `surface`, drawn in the platform's local (flat) coordinates and projected by PLATFORM_MATRIX;
 *  - a `figure`, drawn upright in screen coordinates and standing on the platform.
 * Body motion uses SMIL pose keyframes (works in every evergreen browser, pausable via
 * SVGSVGElement.pauseAnimations); decorative drift uses CSS animations.
 */

export const PLATFORM_MATRIX = 'matrix(1 .29 -.8 .57 285 61)'
/** Racing line around the platform, in local coordinates. */
const LOOP = 'M117 58h154a101 101 0 0 1 0 202H117a101 101 0 0 1 0-202Z'

const INK = '#263b2d'
const INK_FAR = '#55695a'
const ORANGE = '#fc602f'

/** A limb whose shape cycles through `poses` (the first pose is repeated to close the loop). */
function Limb({
  poses,
  dur,
  shift = 0,
  color = INK,
  width = 8,
}: {
  poses: string[]
  dur: string
  shift?: number
  color?: string
  width?: number
}) {
  const ordered = [...poses.slice(shift), ...poses.slice(0, shift)]
  return (
    <path d={ordered[0]} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round">
      <animate attributeName="d" values={[...ordered, ordered[0]].join(';')} dur={dur} repeatCount="indefinite" />
    </path>
  )
}

/** Vertical bob shared by walking/running figures. */
function Bob({ dur, amount, children }: { dur: string; amount: number; children: ReactNode }) {
  return (
    <g>
      <animateTransform
        attributeName="transform"
        type="translate"
        values={`0 0;0 -${amount};0 0;0 -${amount};0 0`}
        dur={dur}
        repeatCount="indefinite"
      />
      {children}
    </g>
  )
}

function GroundShadow({ cx, cy, rx }: { cx: number; cy: number; rx: number }) {
  return <ellipse cx={cx} cy={cy} rx={rx} ry={rx / 4} fill="#1f2b22" opacity=".16" />
}

/* ------------------------------------------------------------------ Lari */

const RUN_DUR = '0.72s'
const RUN_LEGS = [
  'M356 182L378 204L374 236',
  'M356 182L362 211L358 240',
  'M356 182L342 210L322 224',
  'M356 182L370 200L350 216',
]
const RUN_ARMS = [
  'M366 146L350 164L340 156',
  'M366 146L370 168L384 166',
  'M366 146L384 158L396 146',
  'M366 146L370 168L384 166',
]

function RunSurface() {
  return (
    <>
      <rect x="-17" y="24" width="422" height="270" rx="130" fill="url(#rs-track)" />
      {[0, 1, 2, 3].map(i => (
        <rect
          key={i}
          x={-5 + i * 12}
          y={36 + i * 12}
          width={398 - i * 24}
          height={246 - i * 24}
          rx={119 - i * 12}
          fill="none"
          stroke="#ffd7c4"
          strokeWidth="1.2"
        />
      ))}
      <rect x="44" y="85" width="300" height="148" rx="72" fill="url(#rs-field)" stroke="#f9f9f3" strokeWidth="4" />
      <path
        className="animate-flow"
        d={LOOP}
        fill="none"
        stroke="#fff"
        strokeWidth="3"
        strokeDasharray="2 20"
        opacity=".55"
      />
      <path d="M294 240v38m7-35v32m7-30v27" stroke="#fff" strokeWidth="5" />
      <circle r="7" fill="#fff" stroke={ORANGE} strokeWidth="3">
        <animateMotion dur="7s" repeatCount="indefinite" path={LOOP} />
      </circle>
    </>
  )
}

function RunFigure() {
  return (
    <>
      <GroundShadow cx={356} cy={242} rx={30} />
      <Bob dur={RUN_DUR} amount={5}>
        <Limb poses={RUN_LEGS} shift={2} dur={RUN_DUR} color={INK_FAR} />
        <Limb poses={RUN_ARMS} shift={2} dur={RUN_DUR} color={INK_FAR} />
        <path d="M367 140L356 182" stroke={INK} strokeWidth="9" strokeLinecap="round" />
        <circle cx="374" cy="124" r="11" fill={INK} />
        <Limb poses={RUN_LEGS} dur={RUN_DUR} />
        <Limb poses={RUN_ARMS} dur={RUN_DUR} />
      </Bob>
    </>
  )
}

/* ---------------------------------------------------------------- Sepeda */

const CYCLE_DUR = '0.9s'
/** Thigh + shin solved for a 14px crank at 0°, 90°, 180°, 270° (clockwise). */
const CYCLE_LEGS = [
  'M338 170L367 188L362 222',
  'M338 170L349 202L348 236',
  'M338 170L358 198L334 222',
  'M338 170L370 182L348 208',
]

function Wheel({ cx, cy }: { cx: number; cy: number }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r="28" fill="none" stroke={INK} strokeWidth="6" />
      <g stroke="#7d8b80" strokeWidth="2">
        <animateTransform
          attributeName="transform"
          type="rotate"
          from={`0 ${cx} ${cy}`}
          to={`360 ${cx} ${cy}`}
          dur="0.6s"
          repeatCount="indefinite"
        />
        <path d={`M${cx} ${cy - 25}v50M${cx - 25} ${cy}h50M${cx - 18} ${cy - 18}l36 36M${cx + 18} ${cy - 18}l-36 36`} />
      </g>
      <circle cx={cx} cy={cy} r="3.5" fill={INK} />
    </g>
  )
}

function CycleSurface() {
  return (
    <>
      <rect x="-17" y="24" width="422" height="270" rx="130" fill="#cfd8c4" />
      <path d={LOOP} fill="none" stroke="#f4f5ef" strokeWidth="44" />
      <path d={LOOP} fill="none" stroke="#3d4540" strokeWidth="36" />
      <path
        className="animate-flow-fast"
        d={LOOP}
        fill="none"
        stroke="#f4f5ef"
        strokeWidth="2.5"
        strokeDasharray="12 10"
      />
      {[
        [150, 150, 16],
        [182, 132, 11],
        [236, 170, 14],
        [210, 196, 9],
      ].map(([cx, cy, r]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fill="#9fb293" />
      ))}
      <circle r="7" fill={ORANGE} stroke="#fff" strokeWidth="2">
        <animateMotion dur="4.5s" repeatCount="indefinite" path={LOOP} />
      </circle>
    </>
  )
}

function CycleFigure() {
  return (
    <>
      <g className="animate-drift" stroke="#9aa59a" strokeWidth="3" strokeLinecap="round" opacity=".7">
        <path d="M232 180h34M220 198h40M238 216h26" />
      </g>
      <GroundShadow cx={356} cy={252} rx={70} />
      <Wheel cx={306} cy={222} />
      <Wheel cx={404} cy={222} />
      <Limb poses={CYCLE_LEGS} shift={2} dur={CYCLE_DUR} color={INK_FAR} width={7} />
      <path
        d="M306 222L348 222L336 182ZM336 182L386 182L348 222M386 182L404 222"
        fill="none"
        stroke={ORANGE}
        strokeWidth="6"
        strokeLinejoin="round"
      />
      <path d="M386 182L382 166L398 162M326 178h22" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" />
      <g>
        <animateTransform
          attributeName="transform"
          type="rotate"
          from="0 348 222"
          to="360 348 222"
          dur={CYCLE_DUR}
          repeatCount="indefinite"
        />
        <path d="M362 222L334 222" stroke={INK} strokeWidth="4" strokeLinecap="round" />
      </g>
      <circle cx="348" cy="222" r="7" fill={INK} />
      <path d="M338 170L376 142" stroke={INK} strokeWidth="9" strokeLinecap="round" />
      <path d="M376 142L390 158L398 164" fill="none" stroke={INK} strokeWidth="7" strokeLinecap="round" />
      <circle cx="390" cy="130" r="11" fill={INK} />
      <path d="M380 124a12 10 0 0 1 22 0Z" fill={ORANGE} />
      <Limb poses={CYCLE_LEGS} dur={CYCLE_DUR} width={7} />
    </>
  )
}

/* ---------------------------------------------------------------- Hiking */

const HIKE_DUR = '1.3s'
const HIKE_LEGS = [
  'M350 186L368 206L374 234',
  'M350 186L354 212L352 240',
  'M350 186L338 212L328 238',
  'M350 186L360 204L348 224',
]
/** Arm holding the trekking pole: back, mid, front, mid (opposite to the near leg). */
const HIKE_POLE_ARM = [
  'M358 152L352 172L360 184',
  'M358 152L362 174L374 178',
  'M358 152L372 168L386 170',
  'M358 152L362 174L374 178',
]
const HIKE_POLE = ['M360 184L346 240', 'M374 178L372 240', 'M386 170L394 240', 'M374 178L372 240']
const HIKE_FREE_ARM = [
  'M358 152L370 168L380 164',
  'M358 152L360 172L370 172',
  'M358 152L348 170L352 182',
  'M358 152L360 172L370 172',
]

function HikeSurface() {
  return (
    <>
      <rect x="-17" y="24" width="422" height="270" rx="130" fill="#c9d3bd" />
      {[0, 1, 2, 3].map(i => (
        <ellipse
          key={i}
          cx={260 - i * 10}
          cy={140 + i * 6}
          rx={150 - i * 32}
          ry={95 - i * 20}
          fill="none"
          stroke="#b1bea4"
          strokeWidth="2"
        />
      ))}
      <path
        className="animate-flow"
        d="M20 250C70 230 90 200 140 205S220 250 260 210 300 120 360 90"
        fill="none"
        stroke={ORANGE}
        strokeWidth="4"
        strokeDasharray="4 9"
        strokeLinecap="round"
      />
    </>
  )
}

function Pine({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 -34 L-12 -10 H12Z M0 -22 L-15 4 H15Z" fill="#4f6b52" />
      <path d="M0 4v8" stroke="#6b5a44" strokeWidth="3" />
    </g>
  )
}

function HikeFigure() {
  return (
    <>
      <path d="M168 182 L250 92 L330 182Z" fill="#a5b09d" />
      <path d="M262 180 L332 112 L404 180Z" fill="#8f9b88" />
      <path d="M250 92 L232 112 L244 108 L252 116 L262 106 L268 111Z" fill="#f8faf5" />
      <path d="M332 112 L318 126 L328 124 L336 130 L342 122Z" fill="#f8faf5" />
      <Pine x={430} y={176} />
      <Pine x={456} y={190} s={0.8} />
      <Pine x={200} y={206} s={0.9} />
      <GroundShadow cx={352} cy={242} rx={28} />
      <Bob dur={HIKE_DUR} amount={3}>
        <Limb poses={HIKE_LEGS} shift={2} dur={HIKE_DUR} color={INK_FAR} />
        <Limb poses={HIKE_FREE_ARM} dur={HIKE_DUR} color={INK_FAR} width={7} />
        <rect x="334" y="141" width="17" height="33" rx="6" fill={ORANGE} transform="rotate(10 342 158)" />
        <path d="M358 146L350 186" stroke={INK} strokeWidth="9" strokeLinecap="round" />
        <circle cx="364" cy="129" r="11" fill={INK} />
        <path d="M352 124h26" stroke={INK} strokeWidth="4" strokeLinecap="round" />
        <Limb poses={HIKE_LEGS} dur={HIKE_DUR} />
        <Limb poses={HIKE_POLE} dur={HIKE_DUR} color="#7a8a7e" width={3} />
        <Limb poses={HIKE_POLE_ARM} dur={HIKE_DUR} width={7} />
      </Bob>
    </>
  )
}

/* ---------------------------------------------------------------- Renang */

const SWIM_DUR = '1.6s'

function SwimSurface() {
  return (
    <>
      <rect x="-5" y="36" width="398" height="246" rx="119" fill="url(#rs-water)" />
      {[85, 134, 183, 232].map(y => (
        <path key={y} d={`M24 ${y}H364`} stroke="#fff" strokeWidth="4" strokeDasharray="8 6" opacity=".9" />
      ))}
      {[85, 134, 183, 232].map(y => (
        <path key={`o${y}`} d={`M30 ${y}H364`} stroke={ORANGE} strokeWidth="4" strokeDasharray="8 34" />
      ))}
      <g className="animate-drift" opacity=".35">
        {[60, 110, 160, 210, 255].map(y => (
          <path
            key={y}
            d={`M20 ${y}q20-8 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0`}
            fill="none"
            stroke="#fff"
            strokeWidth="2"
          />
        ))}
      </g>
    </>
  )
}

function Arm({ begin, color }: { begin: string; color: string }) {
  return (
    <g>
      <animateTransform
        attributeName="transform"
        type="rotate"
        from="0 372 200"
        to="360 372 200"
        dur={SWIM_DUR}
        begin={begin}
        repeatCount="indefinite"
      />
      <path d="M372 200L372 168" stroke={color} strokeWidth="8" strokeLinecap="round" />
    </g>
  )
}

function SwimFigure() {
  return (
    <>
      <defs>
        <clipPath id="rs-swim-clip">
          <rect x="250" y="150" width="190" height="80" />
        </clipPath>
      </defs>
      <Arm begin="-0.8s" color={INK_FAR} />
      <Limb poses={['M312 206L282 212', 'M312 206L282 200']} dur="0.4s" color={INK_FAR} width={7} />
      <Limb poses={['M312 206L282 200', 'M312 206L282 212']} dur="0.4s" width={7} />
      <path d="M312 206L376 200" stroke={INK} strokeWidth="11" strokeLinecap="round" />
      <circle cx="390" cy="198" r="10" fill={ORANGE}>
        <animate attributeName="cy" values="198;194;198" dur="0.8s" repeatCount="indefinite" />
      </circle>
      <g clipPath="url(#rs-swim-clip)">
        <path
          className="animate-drift"
          d="M250 210q10-6 20 0t20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0V232H250Z"
          fill="#4f9fd0"
          opacity=".8"
        />
      </g>
      <Arm begin="0s" color={INK} />
      {[0, 0.4].map(delay => (
        <circle key={delay} cx="404" cy="204" r="3" fill="#fff">
          <animate attributeName="r" values="2;9" dur="0.8s" begin={`${delay}s`} repeatCount="indefinite" />
          <animate attributeName="opacity" values=".9;0" dur="0.8s" begin={`${delay}s`} repeatCount="indefinite" />
        </circle>
      ))}
    </>
  )
}

/* -------------------------------------------------------------- Kekuatan */

const SQUAT = { dur: '2.4s', keyTimes: '0;0.5;1', keySplines: '.45 0 .55 1;.45 0 .55 1' }

/** Two-pose eased loop (stand → bottom → stand) for the squat. */
function Squat({ from, to, attr = 'd' }: { from: string; to: string; attr?: string }) {
  return (
    <animate
      attributeName={attr}
      values={`${from};${to};${from}`}
      dur={SQUAT.dur}
      keyTimes={SQUAT.keyTimes}
      calcMode="spline"
      keySplines={SQUAT.keySplines}
      repeatCount="indefinite"
    />
  )
}

function StrengthSurface() {
  return (
    <>
      <rect x="-17" y="24" width="422" height="270" rx="130" fill="#343c37" />
      <g stroke="#414a44" strokeWidth="2">
        {[60, 100, 140, 180, 220, 260].map(y => (
          <path key={`h${y}`} d={`M0 ${y}H390`} />
        ))}
        {[40, 90, 140, 190, 240, 290, 340].map(x => (
          <path key={`v${x}`} d={`M${x} 30V290`} />
        ))}
      </g>
      <rect x="110" y="88" width="172" height="142" rx="14" fill={ORANGE} />
      <rect x="128" y="104" width="136" height="110" rx="8" fill="#e9895f" />
    </>
  )
}

function Dumbbell({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-10 0h20" stroke="#c8cfc3" strokeWidth="4" />
      <rect x="-16" y="-7" width="7" height="14" rx="2" fill="#1d2b22" />
      <rect x="9" y="-7" width="7" height="14" rx="2" fill="#1d2b22" />
    </g>
  )
}

function StrengthFigure() {
  return (
    <>
      <Dumbbell x={470} y={214} />
      <Dumbbell x={490} y={232} />
      <GroundShadow cx={356} cy={242} rx={30} />
      <path
        d="M352 184L350 212L352 240"
        fill="none"
        stroke={INK_FAR}
        strokeWidth="8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <Squat from="M352 184L350 212L352 240" to="M332 206L362 216L352 240" />
      </path>
      <path d="M356 184L357 140" stroke={INK} strokeWidth="9" strokeLinecap="round">
        <Squat from="M356 184L357 140" to="M334 206L350 166" />
      </path>
      <path
        d="M356 184L360 212L360 240"
        fill="none"
        stroke={INK}
        strokeWidth="8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <Squat from="M356 184L360 212L360 240" to="M334 206L374 214L360 240" />
      </path>
      <path d="M352 240h16" stroke={INK} strokeWidth="6" strokeLinecap="round" />
      <circle cx="362" cy="137" r="21" fill="#1d2b22" stroke={ORANGE} strokeWidth="3">
        <Squat from="362" to="356" attr="cx" />
        <Squat from="137" to="163" attr="cy" />
      </circle>
      <circle cx="362" cy="137" r="5" fill="#c8cfc3">
        <Squat from="362" to="356" attr="cx" />
        <Squat from="137" to="163" attr="cy" />
      </circle>
      <circle cx="360" cy="122" r="11" fill={INK}>
        <Squat from="360" to="356" attr="cx" />
        <Squat from="122" to="148" attr="cy" />
      </circle>
      <path
        d="M357 146L372 152L366 136"
        fill="none"
        stroke={INK}
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <Squat from="M357 146L372 152L366 136" to="M350 170L366 178L360 162" />
      </path>
    </>
  )
}

export const scenes: Record<Sport, { Surface: () => ReactNode; Figure: () => ReactNode; label: string }> = {
  run: { Surface: RunSurface, Figure: RunFigure, label: 'lintasan lari dengan orang berlari' },
  cycle: { Surface: CycleSurface, Figure: CycleFigure, label: 'jalan raya dengan pesepeda mengayuh' },
  hike: { Surface: HikeSurface, Figure: HikeFigure, label: 'jalur gunung dengan pendaki berjalan' },
  swim: { Surface: SwimSurface, Figure: SwimFigure, label: 'kolam renang dengan perenang gaya bebas' },
  strength: { Surface: StrengthSurface, Figure: StrengthFigure, label: 'area latihan dengan orang melakukan squat' },
}
