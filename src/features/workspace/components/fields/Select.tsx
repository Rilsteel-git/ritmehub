'use client'

import { useId, useRef, useState } from 'react'
import { Chevron, panelClass, triggerClass, usePopover } from './use-popover'

export type SelectOption = { value: string; label: string }

/**
 * Custom dropdown in the design system. Submits through a hidden input, so it works inside normal and GET forms.
 * Keyboard: arrows, Home/End, Enter or Space to choose, Escape to close, type to jump.
 */
export default function Select({
  id,
  name,
  options,
  defaultValue = '',
  onChange,
  className = '',
}: {
  id: string
  name: string
  options: SelectOption[]
  defaultValue?: string
  /** Called after the hidden input holds the new value, so a form can submit straight away. */
  onChange?: (value: string) => void
  className?: string
}) {
  const [value, setValue] = useState(defaultValue)
  const [active, setActive] = useState(0)
  const { open, setOpen, root } = usePopover()
  const hidden = useRef<HTMLInputElement>(null)
  const listId = useId()
  const current = options.find(o => o.value === value) ?? options[0]

  const openList = () => {
    setActive(
      Math.max(
        0,
        options.findIndex(o => o.value === value),
      ),
    )
    setOpen(true)
  }
  const choose = (next: string) => {
    setValue(next)
    if (hidden.current) hidden.current.value = next
    setOpen(false)
    root.current?.querySelector<HTMLElement>('[data-trigger]')?.focus()
    if (next !== value) onChange?.(next)
  }
  const move = (to: number) => setActive(Math.min(options.length - 1, Math.max(0, to)))

  function onKeyDown(event: React.KeyboardEvent) {
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
        event.preventDefault()
        openList()
      }
      return
    }
    if (event.key === 'ArrowDown') move(active + 1)
    else if (event.key === 'ArrowUp') move(active - 1)
    else if (event.key === 'Home') move(0)
    else if (event.key === 'End') move(options.length - 1)
    else if (event.key === 'Enter' || event.key === ' ') choose(options[active].value)
    else if (event.key === 'Tab') setOpen(false)
    else if (event.key.length === 1) {
      const hit = options.findIndex(o => o.label.toLowerCase().startsWith(event.key.toLowerCase()))
      if (hit >= 0) move(hit)
      return
    } else return
    event.preventDefault()
  }

  return (
    <div ref={root} className={`relative ${className}`}>
      <input ref={hidden} type="hidden" name={name} value={value} readOnly />
      <button
        type="button"
        id={id}
        data-trigger
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open ? `${listId}-${active}` : undefined}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={onKeyDown}
        className={triggerClass}
      >
        <span className="truncate">{current?.label}</span>
        <Chevron open={open} />
      </button>
      {open && (
        <ul
          id={listId}
          role="listbox"
          aria-labelledby={id}
          className={`${panelClass} max-h-64 w-full min-w-[200px] overflow-auto`}
        >
          {options.map((option, index) => (
            <li
              key={option.value}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={option.value === value}
              onPointerEnter={() => setActive(index)}
              onClick={() => choose(option.value)}
              className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-[14px] ${
                index === active ? 'bg-ws-surface-subtle' : ''
              } ${option.value === value ? 'font-semibold text-ws-green' : ''}`}
            >
              <span>{option.label}</span>
              {option.value === value && (
                <svg
                  viewBox="0 0 24 24"
                  className="size-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  aria-hidden="true"
                >
                  <path d="m5 12 4 4L19 6" />
                </svg>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
