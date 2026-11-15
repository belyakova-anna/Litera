const SIZES = {
  sm: { box: 'h-14 w-10', star: 'text-lg' },
  card: { box: 'h-28 w-20', star: 'text-2xl' },
  md: { box: 'h-36 w-24', star: 'text-2xl' },
  /** Tall enough to sit beside title → status on the new-book form. */
  form: { box: 'h-full min-h-56 w-36', star: 'text-3xl' },
  lg: { box: 'h-44 w-32', star: 'text-3xl' },
} as const

/** Cover slot: API image when present, otherwise the shared ✦ placeholder. */
export function BookCover({
  src,
  className = '',
  size = 'md',
}: {
  src: string | null | undefined
  className?: string
  size?: keyof typeof SIZES
}) {
  const { box, star } = SIZES[size]

  return (
    <div
      className={`shrink-0 overflow-hidden border border-gold/50 bg-cloud/40 ${box} ${className}`}
      aria-hidden={!src}
    >
      {src ? (
        <img src={src} alt="" className="h-full w-full object-cover" loading="lazy" />
      ) : (
        <div
          className={`flex h-full w-full items-center justify-center bg-navy/10 font-display text-gold ${star}`}
        >
          ✦
        </div>
      )}
    </div>
  )
}
