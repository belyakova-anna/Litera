/** Width + 2:3 book aspect — same proportions everywhere. */
const SIZES = {
  sm: { box: 'w-10', star: 'text-lg' },
  card: { box: 'w-20', star: 'text-2xl' },
  md: { box: 'w-28', star: 'text-2xl' },
  lg: { box: 'w-32', star: 'text-3xl' },
} as const

/** Cover slot: API image when present, otherwise the shared ✦ placeholder. */
export function BookCover({
  src,
  className = '',
  size = 'md',
  placeholder = true,
}: {
  src: string | null | undefined
  className?: string
  size?: keyof typeof SIZES
  /** When false and empty, render blank slot (e.g. under a full-area upload control). */
  placeholder?: boolean
}) {
  const { box, star } = SIZES[size]

  return (
    <div
      className={`relative aspect-[2/3] shrink-0 overflow-hidden border border-gold/50 bg-navy/10 ${box} ${className}`}
      aria-hidden={!src}
    >
      {src ? (
        <img
          src={src}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
          loading="lazy"
        />
      ) : placeholder ? (
        <span
          className={`absolute inset-0 flex items-center justify-center font-display text-gold ${star}`}
        >
          ✦
        </span>
      ) : null}
    </div>
  )
}
