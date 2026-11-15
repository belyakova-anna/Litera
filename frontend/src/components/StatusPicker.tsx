import { useEffect, useId, useRef, useState } from 'react'
import type { BookStatus } from '../api/types'

export const STATUS_OPTIONS: { value: BookStatus; label: string }[] = [
  { value: 'reading', label: 'читаю' },
  { value: 'finished', label: 'прочитано' },
  { value: 'paused', label: 'на паузе' },
  { value: 'want', label: 'хочу прочитать' },
]

export const STATUS_LABEL: Record<string, string> = Object.fromEntries(
  STATUS_OPTIONS.map((o) => [o.value, o.label]),
)

type Props = {
  value: BookStatus | string
  onChange: (status: BookStatus) => void
  size?: 'sm' | 'md'
  disabled?: boolean
  className?: string
  /** `chips` — all options; `menu` — current status, opens a list on click. */
  variant?: 'chips' | 'menu'
}

/** Sketch-style status control. */
export function StatusPicker({
  value,
  onChange,
  size = 'md',
  disabled = false,
  className = '',
  variant = 'chips',
}: Props) {
  if (variant === 'menu') {
    return (
      <StatusMenu
        value={value}
        onChange={onChange}
        size={size}
        disabled={disabled}
        className={className}
      />
    )
  }

  const pad = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1.5 text-sm'

  return (
    <div
      role="radiogroup"
      aria-label="Статус"
      className={`flex flex-wrap gap-2 ${className}`}
    >
      {STATUS_OPTIONS.map((opt) => {
        const selected = value === opt.value
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={selected}
            disabled={disabled}
            onClick={() => {
              if (!selected) onChange(opt.value)
            }}
            className={`${pad} font-medium uppercase tracking-wide transition disabled:opacity-60 ${
              selected
                ? 'border-2 border-navy bg-navy text-gold-soft shadow-[2px_3px_0_rgba(30,58,95,0.2)]'
                : 'border-2 border-navy/20 bg-paper text-navy/70 hover:border-navy/50 hover:text-navy'
            }`}
          >
            {opt.label}
          </button>
        )
      })}
    </div>
  )
}

function StatusMenu({
  value,
  onChange,
  size = 'sm',
  disabled = false,
  className = '',
}: Omit<Props, 'variant'>) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const listId = useId()
  const pad = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1.5 text-sm'
  const label = STATUS_LABEL[value] ?? value

  useEffect(() => {
    if (!open) return
    function onDoc(e: MouseEvent) {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDoc)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div ref={rootRef} className={`relative inline-block ${className}`}>
      <button
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((v) => !v)}
        className={`${pad} inline-flex items-center gap-1.5 border-2 border-navy bg-navy font-medium uppercase tracking-wide text-gold-soft shadow-[2px_3px_0_rgba(30,58,95,0.2)] transition hover:bg-cobalt disabled:opacity-60`}
      >
        {label}
        <span className="text-[0.95em] leading-none" aria-hidden>
          {open ? '▴' : '▾'}
        </span>
      </button>
      {open && (
        <ul
          id={listId}
          role="listbox"
          aria-label="Статус"
          className="absolute left-0 top-[calc(100%+6px)] z-40 min-w-full border-2 border-gold/60 bg-paper py-1 shadow-[4px_6px_0_rgba(30,58,95,0.15)]"
        >
          {STATUS_OPTIONS.map((opt) => {
            const selected = value === opt.value
            return (
              <li key={opt.value} role="option" aria-selected={selected}>
                <button
                  type="button"
                  onClick={() => {
                    if (!selected) onChange(opt.value)
                    setOpen(false)
                  }}
                  className={`block w-full whitespace-nowrap px-3 py-1.5 text-left text-sm uppercase tracking-wide transition hover:bg-cloud/60 ${
                    selected ? 'font-semibold text-navy' : 'text-navy/70'
                  }`}
                >
                  {opt.label}
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
