'use client'

import type { ReactNode } from 'react'
import { useFormStatus } from 'react-dom'

/** Submit button that disables itself while its form's Server Action runs. */
export default function SubmitButton({
  children,
  pendingLabel,
  className,
  name,
  value,
}: {
  children: ReactNode
  pendingLabel?: string
  className: string
  name?: string
  value?: string
}) {
  const { pending } = useFormStatus()
  return (
    <button type="submit" name={name} value={value} disabled={pending} aria-busy={pending} className={className}>
      {pending && pendingLabel ? pendingLabel : children}
    </button>
  )
}
