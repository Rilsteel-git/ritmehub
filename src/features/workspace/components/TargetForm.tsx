'use client'

import { useActionState } from 'react'
import { AVAILABLE_DAYS, GOALS, type DemoProfile } from '../demo'
import { saveTargets, type FormResult } from '../server/actions'
import { buttonClass, Field, inputClass } from './ui'

/** Target form posted to a Server Action; works without JavaScript, shows the result when it has it. */
export default function TargetForm({ profile }: { profile: DemoProfile }) {
  const [result, action, pending] = useActionState<FormResult, FormData>(saveTargets, null)
  return (
    <form action={action}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Target event" htmlFor="goal">
          <select id="goal" name="goal" defaultValue={profile.goal} className={inputClass}>
            <option value="">Belum ada event</option>
            {GOALS.map(goal => (
              <option key={goal}>{goal}</option>
            ))}
          </select>
        </Field>
        <Field label="Tanggal event (opsional)" htmlFor="event">
          <input type="date" id="event" name="event" defaultValue={profile.event} className={inputClass} />
        </Field>
        <Field label="Target finish (opsional)" htmlFor="finish" hint="Format jam:menit:detik.">
          <input
            id="finish"
            name="finish"
            placeholder="Contoh: 02:15:00"
            defaultValue={profile.finish}
            pattern="[0-9]{1,2}:[0-5][0-9]:[0-5][0-9]"
            title="Gunakan format jam:menit:detik, misalnya 02:15:00"
            className={inputClass}
          />
        </Field>
        <Field label="Ketersediaan latihan" htmlFor="available">
          <select id="available" name="available" defaultValue={profile.available} className={inputClass}>
            <option value="">Belum ditentukan</option>
            {AVAILABLE_DAYS.map(n => (
              <option key={n} value={n}>
                {n} hari / minggu
              </option>
            ))}
          </select>
        </Field>
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button type="submit" disabled={pending} className={buttonClass('primary')}>
          {pending ? 'Menyimpan…' : 'Simpan target'}
        </button>
        <p
          role="status"
          className={`text-[13px] font-semibold ${result?.ok === false ? 'text-ws-error' : 'text-ws-success-text'}`}
        >
          {result?.message}
        </p>
      </div>
    </form>
  )
}
