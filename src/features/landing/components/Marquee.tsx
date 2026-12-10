import { SPORTS, sportExamples } from '../content'

const ITEMS = [...SPORTS.map(key => sportExamples[key].name), 'Pemulihan', 'Tidur', 'Target event']

/** Infinite ticker of sports and topics; decorative, duplicated once for a seamless loop. */
export default function Marquee() {
  return (
    <div aria-hidden="true" className="overflow-hidden border-y border-ink bg-ink py-4 text-paper">
      <div className="flex w-max animate-marquee">
        {[0, 1].map(copy => (
          <div key={copy} className="flex shrink-0 items-center">
            {ITEMS.map(item => (
              <span
                key={`${copy}-${item}`}
                className="flex items-center gap-8 px-8 font-heading text-[clamp(20px,2.4vw,34px)] font-bold tracking-[-0.03em]"
              >
                {item}
                <span className="size-2.5 rounded-full bg-orange" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
