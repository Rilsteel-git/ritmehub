'use client'

import Form from 'next/form'
import { useRef, useState, type FormEvent } from 'react'
import { historyBounds, isPeriod, PERIODS, type HistoryQuery } from '../history'
import { routes } from '../nav'
import DatePicker from './fields/DatePicker'
import Select from './fields/Select'
import { buttonClass, Field } from './ui'

/**
 * GET form via next/form (client navigation, still works without JavaScript; the server validates too). With JavaScript, an invalid
 * range is caught here so the current results stay on screen, and changing the period applies at once.
 */
export default function HistoryFilter({ query }: { query: HistoryQuery }) {
  const [error, setError] = useState('')
  const formRef = useRef<HTMLFormElement>(null)

  function validate(event: FormEvent<HTMLFormElement>) {
    const data = new FormData(event.currentTarget)
    const value = (key: keyof HistoryQuery) => String(data.get(key) ?? query[key])
    const period = value('period')
    try {
      if (!isPeriod(period)) throw new Error('Periode tidak dikenal.')
      historyBounds({ period, anchor: value('anchor'), from: value('from'), to: value('to') })
      setError('')
    } catch (err) {
      event.preventDefault()
      setError(err instanceof Error ? err.message : 'Filter tanggal tidak valid.')
    }
  }

  const custom = query.period === 'custom'
  return (
    <Form
      ref={formRef}
      action={routes.history}
      onSubmit={validate}
      className="mt-5 grid gap-4 sm:flex sm:flex-wrap sm:items-end"
    >
      <Field label="Periode" htmlFor="history-period">
        <Select
          id="history-period"
          name="period"
          defaultValue={query.period}
          options={PERIODS.map(p => ({ value: p.value, label: p.label }))}
          onChange={() => formRef.current?.requestSubmit()}
          className="sm:w-48"
        />
      </Field>
      {custom ? (
        <>
          <Field label="Dari tanggal" htmlFor="history-from">
            <DatePicker id="history-from" name="from" defaultValue={query.from} />
          </Field>
          <Field label="Sampai tanggal" htmlFor="history-to">
            <DatePicker id="history-to" name="to" defaultValue={query.to} />
          </Field>
          <input type="hidden" name="anchor" value={query.anchor} />
        </>
      ) : (
        <>
          <Field label="Tanggal acuan" htmlFor="history-anchor">
            <DatePicker id="history-anchor" name="anchor" defaultValue={query.anchor} className="sm:w-52" />
          </Field>
          <input type="hidden" name="from" value={query.from} />
          <input type="hidden" name="to" value={query.to} />
        </>
      )}
      <button type="submit" className={buttonClass('secondary')}>
        Terapkan tanggal
      </button>
      {!custom && (
        <small id="history-anchor-hint" className="-mt-2 w-full text-[12px] text-ws-text-muted">
          Pekan dimulai Senin.
        </small>
      )}
      <p role="alert" className="w-full text-[13px] font-semibold text-ws-error empty:hidden">
        {error}
      </p>
    </Form>
  )
}
