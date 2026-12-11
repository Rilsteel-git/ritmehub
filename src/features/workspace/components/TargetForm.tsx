'use client'

import { useActionState } from 'react'
import { AVAILABLE_DAYS, GOALS, type DemoProfile } from '../demo'
import { saveTargets, type FormResult } from '../server/actions'
import DatePicker from './fields/DatePicker'
import DurationPicker from './fields/DurationPicker'
import Select from './fields/Select'
import { buttonClass, Field, inputClass } from './ui'

/** Target form posted to a Server Action; the pickers submit through hidden inputs. */
export default function TargetForm({ profile, goalId }: { profile: DemoProfile; goalId?: string }) {
  const [result, action, pending] = useActionState<FormResult, FormData>(saveTargets, null)
  return (
    <form action={action}>
      {goalId && <input type="hidden" name="goalId" value={goalId} />}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Target event" htmlFor="goal">
          <Select
            id="goal"
            name="goal"
            defaultValue={profile.goal}
            options={[{ value: '', label: 'Belum ada event' }, ...GOALS.map(goal => ({ value: goal, label: goal }))]}
          />
        </Field>
        <Field label="Nama event (opsional)" htmlFor="eventName">
          <input
            id="eventName"
            name="eventName"
            type="text"
            maxLength={80}
            autoComplete="off"
            defaultValue={profile.eventName}
            placeholder="Contoh: Bali Half Marathon"
            className={inputClass}
          />
        </Field>
        <Field label="Tanggal event (opsional)" htmlFor="event">
          <DatePicker id="event" name="event" defaultValue={profile.event} clearable />
        </Field>
        <Field label="Target finish (opsional)" htmlFor="finish" hint="Jam, menit, dan detik.">
          <DurationPicker id="finish" name="finish" defaultValue={profile.finish} placeholder="Pilih waktu" />
        </Field>
        <Field label="Ketersediaan latihan" htmlFor="available">
          <Select
            id="available"
            name="available"
            defaultValue={profile.available}
            options={[
              { value: '', label: 'Belum ditentukan' },
              ...AVAILABLE_DAYS.map(n => ({ value: String(n), label: `${n} hari / minggu` })),
            ]}
          />
        </Field>
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button type="submit" disabled={pending} className={buttonClass('primary')}>
          {pending ? 'Menyimpan…' : goalId ? 'Simpan perubahan' : 'Simpan target'}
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
