import type { ReactNode } from 'react'

export function StarBurst({
  className = '',
  size = 28,
  twinkle = false,
}: {
  className?: string
  size?: number
  twinkle?: boolean
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={`${twinkle ? 'twinkle' : ''} ${className}`}
      aria-hidden
    >
      <path
        d="M32 2 L35 26 L58 18 L38 32 L58 46 L35 38 L32 62 L29 38 L6 46 L26 32 L6 18 L29 26 Z"
        fill="#c9a227"
        stroke="#1e3a5f"
        strokeWidth="1.2"
      />
      <circle cx="32" cy="32" r="4" fill="#f7f0e4" stroke="#1e3a5f" strokeWidth="0.8" />
    </svg>
  )
}

export function Crescent({
  className = '',
  size = 34,
}: {
  className?: string
  size?: number
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={className}
      aria-hidden
    >
      <path
        d="M40 8 C22 10 12 28 18 44 C22 54 32 60 44 58 C28 56 20 40 26 24 C30 16 36 10 40 8 Z"
        fill="#e0c86a"
        stroke="#1e3a5f"
        strokeWidth="1.4"
      />
    </svg>
  )
}

export function Sun({
  className = '',
  size = 40,
}: {
  className?: string
  size?: number
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      className={className}
      aria-hidden
    >
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
        <line
          key={deg}
          x1="40"
          y1="8"
          x2="40"
          y2="16"
          stroke="#c9a227"
          strokeWidth="2.2"
          strokeLinecap="round"
          transform={`rotate(${deg} 40 40)`}
        />
      ))}
      <circle cx="40" cy="40" r="18" fill="#e0c86a" stroke="#1e3a5f" strokeWidth="1.5" />
    </svg>
  )
}

export function EngravedFrame({ children }: { children: ReactNode }) {
  return (
    <div className="relative">
      {/* Single gold frame; left inset clears the sketch ribbon (w-4). */}
      <div
        className="pointer-events-none absolute top-3 right-3 bottom-3 left-6 z-0 border border-gold sm:left-7"
        aria-hidden
      />
      <div className="pointer-events-none absolute inset-0 z-0" aria-hidden>
        <div className="absolute left-8 top-4 sm:left-9">
          <StarBurst size={22} />
        </div>
        <div className="absolute right-5 top-4">
          <Crescent size={24} />
        </div>
        <div className="absolute bottom-4 left-8 sm:left-9">
          <Crescent size={20} className="-scale-x-100" />
        </div>
        <div className="absolute bottom-4 right-5">
          <StarBurst size={22} />
        </div>
      </div>
      <div className="relative z-10 py-10 pl-10 pr-8 sm:py-12 sm:pl-14 sm:pr-12">{children}</div>
    </div>
  )
}
