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
}: {
  src: string | null | undefined
  className?: string
  size?: keyof typeof SIZES
}) {
  const { box, star } = SIZES[size]

  return (
    <div
      className={`flex aspect-[2/3] shrink-0 items-center justify-center overflow-hidden border border-gold/50 bg-navy/10 font-display text-gold ${box} ${className}`}
      aria-hidden={!src}
    >
      {src ? (
        <img src={src} alt="" className="h-full w-full object-cover" loading="lazy" />
      ) : (
        <span className={star}>✦</span>
      )}
    </div>
  )
}
