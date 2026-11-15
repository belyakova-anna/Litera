import { useRef, useState } from 'react'
import { BookCover } from './BookCover'
import { readCoverFile } from '../lib/coverImage'

const btnFace =
  'flex h-6 w-6 items-center justify-center border border-navy/20 bg-paper/95 text-navy shadow-sm hover:border-gold hover:text-cobalt disabled:opacity-60'

function UploadIcon({ className = 'h-3.5 w-3.5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M12 16V6" />
      <path d="M8 10l4-4 4 4" />
      <path d="M4 18h16" />
    </svg>
  )
}

/** Editable cover: upload from device, replace, or clear (Google / custom). */
export function CoverPicker({
  src,
  onChange,
  size = 'lg',
  className = '',
  disabled = false,
}: {
  src: string | null
  onChange: (url: string | null) => void
  size?: 'sm' | 'card' | 'md' | 'lg'
  className?: string
  disabled?: boolean
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [hovered, setHovered] = useState(false)

  async function handleFile(file: File | undefined) {
    if (!file) return
    setBusy(true)
    setError(null)
    try {
      onChange(await readCoverFile(file))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось загрузить')
    } finally {
      setBusy(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  function openPicker() {
    if (disabled || busy) return
    inputRef.current?.click()
    // Native file dialog steals focus; after it closes, clear hover/focus
    // so the overlay does not stay visible when the cursor already left.
    ;(document.activeElement as HTMLElement | null)?.blur()
    setHovered(false)
  }

  const showActions = Boolean(src) && !disabled && hovered

  return (
    <div className={`flex flex-col items-center gap-1 self-center sm:self-start ${className}`}>
      <div
        className="relative"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <BookCover src={src} size={size} placeholder={Boolean(src) || disabled} />
        {!disabled && (
          <>
            {!src ? (
              <button
                type="button"
                onClick={openPicker}
                disabled={busy}
                className="absolute inset-0 z-[1] flex cursor-pointer items-center justify-center text-navy transition hover:bg-navy/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold disabled:cursor-wait"
                aria-label="Загрузить обложку"
                title="Загрузить обложку"
              >
                {busy ? (
                  <span className="text-[10px] leading-none">…</span>
                ) : (
                  <UploadIcon />
                )}
              </button>
            ) : (
              <div
                className={`absolute inset-0 z-[2] transition-opacity ${
                  showActions
                    ? 'pointer-events-auto opacity-100'
                    : 'pointer-events-none opacity-0'
                }`}
              >
                <button
                  type="button"
                  onClick={openPicker}
                  disabled={busy}
                  className="absolute inset-0 cursor-pointer bg-navy/40 disabled:cursor-wait"
                  aria-label="Заменить обложку"
                  title="Заменить обложку"
                />
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    setError(null)
                    onChange(null)
                  }}
                  className={`absolute right-1 top-1 z-[1] ${btnFace} text-base leading-none hover:border-ochre hover:text-ochre`}
                  aria-label="Удалить обложку"
                  title="Удалить обложку"
                >
                  ×
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    openPicker()
                  }}
                  disabled={busy}
                  className={`absolute bottom-1 right-1 z-[1] ${btnFace}`}
                  aria-label="Заменить обложку"
                  title="Заменить обложку"
                >
                  {busy ? (
                    <span className="text-[10px] leading-none">…</span>
                  ) : (
                    <UploadIcon />
                  )}
                </button>
              </div>
            )}
          </>
        )}
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="sr-only"
          tabIndex={-1}
          onChange={(e) => void handleFile(e.target.files?.[0])}
        />
      </div>
      {error && <p className="max-w-[8rem] text-center text-xs text-ochre">{error}</p>}
    </div>
  )
}
