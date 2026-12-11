'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState, useTransition } from 'react'
import type { Symptom } from '../readiness'
import { saveCheckinAction } from '../server/actions'

const SYMPTOMS: { value: Symptom; label: string }[] = [
  { value: 'sehat', label: 'Sehat' },
  { value: 'lemas', label: 'Lemas' },
  { value: 'demam', label: 'Demam' },
  { value: 'sakit', label: 'Sakit' },
]

/** Calendar day in UTC+7, the same clock the server uses. */
const localToday = () => new Date(Date.now() + 7 * 3_600_000).toISOString().slice(0, 10)

/**
 * "How is your body today?" for one day. The pick shows at once and is saved in the background, with no page load. The
 * choice belongs to `day`: a new day starts empty, and when the page was left open past midnight it refreshes itself on
 * return so yesterday's pick never carries over.
 */
export default function CheckinControl({ day, saved }: { day: string; saved: Symptom | null }) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  // Optimistic pick, tagged with the day it was made for; any other day falls back to what the server says.
  const [pick, setPick] = useState<{ day: string; value: Symptom } | null>(null)
  const current = pick && pick.day === day ? pick.value : saved

  useEffect(() => {
    const check = () => {
      if (document.visibilityState === 'visible' && localToday() !== day) router.refresh()
    }
    check()
    document.addEventListener('visibilitychange', check)
    window.addEventListener('focus', check)
    return () => {
      document.removeEventListener('visibilitychange', check)
      window.removeEventListener('focus', check)
    }
  }, [day, router])

  const choose = (value: Symptom) => {
    if (value === current) return
    setPick({ day, value })
    startTransition(async () => {
      const ok = await saveCheckinAction(value)
      if (!ok) setPick(null)
    })
  }

  return (
    <div className="mt-5 border-t border-ws-border pt-5">
      <span id="checkin-label" className="mb-2.5 block text-[14px] font-semibold">
        Bagaimana badanmu hari ini?
      </span>
      <div
        role="group"
        aria-labelledby="checkin-label"
        aria-busy={pending}
        className="grid grid-cols-4 gap-1 rounded-2xl bg-ws-surface-subtle p-1"
      >
        {SYMPTOMS.map(item => (
          <button
            key={item.value}
            type="button"
            aria-pressed={current === item.value}
            onClick={() => choose(item.value)}
            className="min-h-11 rounded-xl px-1 text-[14px] font-semibold text-ws-text-muted transition-colors hover:text-ws-text aria-pressed:bg-ws-primary aria-pressed:text-white"
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  )
}
