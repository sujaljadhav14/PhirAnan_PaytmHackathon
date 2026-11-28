import React from 'react'

interface PhirAanaLogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg'
  showWordmark?: boolean
  wordmarkCase?: 'lower' | 'upper'
  className?: string
}

const ICON_SIZES = {
  xs: 34,
  sm: 44,
  md: 54,
  lg: 72,
}

export function PhirAanaLogo({
  size = 'sm',
  showWordmark = true,
  wordmarkCase = 'lower',
  className = '',
}: PhirAanaLogoProps) {
  const px = ICON_SIZES[size]

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width={px}
        height={px}
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Outer circular return arrow in deep ink (#101A2B) */}
        <path
          d="M 96 48 A 42 42 0 1 1 88 30"
          stroke="#101A2B"
          strokeWidth="5.5"
          strokeLinecap="round"
        />
        {/* Arrowhead */}
        <path
          d="M 92 22 L 94 37 L 79 34 Z"
          fill="#101A2B"
        />

        {/* Inner lane ring & winding path */}
        <path
          d="M 41 78 C 28 70, 27 42, 46 31 C 63 22, 85 28, 90 48 C 94 64, 84 84, 62 88 C 56 89, 53 89, 58 84 C 66 76, 73 72, 62 66 C 51 60, 58 52, 72 50"
          stroke="#101A2B"
          strokeWidth="3.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M 41 78 C 52 75, 58 70, 49 64 C 41 59, 49 51, 66 47"
          stroke="#101A2B"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Awning support posts */}
        <line x1="41" y1="53" x2="41" y2="78" stroke="#F2A33A" strokeWidth="3.8" strokeLinecap="round" />
        <line x1="79" y1="53" x2="79" y2="75" stroke="#F2A33A" strokeWidth="3.8" strokeLinecap="round" />

        {/* Shop awning: 4 alternating amber (#F2A33A) and teal (#136B5E) stripes */}
        {/* Stripe 1: Amber */}
        <path
          d="M 42 36 L 52 36 L 50 51 C 50 54.5, 45 56, 41.5 55 C 38 54, 36.5 51, 37.5 48 Z"
          fill="#F2A33A"
        />
        {/* Stripe 2: Teal */}
        <path
          d="M 52 36 L 61 36 L 61 51 C 61 54.5, 56 56, 53 55 C 50.5 54, 50 52, 50 51 Z"
          fill="#136B5E"
        />
        {/* Stripe 3: Amber */}
        <path
          d="M 61 36 L 70 36 L 72 51 C 72 54.5, 67 56, 64 55 C 61.5 54, 61 52, 61 51 Z"
          fill="#F2A33A"
        />
        {/* Stripe 4: Teal */}
        <path
          d="M 70 36 L 78 36 L 83 48 C 84 51, 82.5 54, 79 55 C 75.5 56, 72 54, 72 51 Z"
          fill="#136B5E"
        />
      </svg>

      {showWordmark && (
        <span
          className={`font-sans font-bold tracking-tight text-ink ${
            size === 'xs'
              ? 'text-base'
              : size === 'sm'
              ? 'text-lg'
              : size === 'md'
              ? 'text-2xl'
              : 'text-3xl'
          } ${wordmarkCase === 'upper' ? 'uppercase tracking-[0.14em] text-sm' : ''}`}
        >
          {wordmarkCase === 'upper' ? 'PHIR AANA' : 'phir aana'}
        </span>
      )}
    </span>
  )
}
