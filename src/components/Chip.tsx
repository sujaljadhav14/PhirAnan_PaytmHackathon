'use client'

interface ChipProps {
  label: string
  selected?: boolean
  onClick?: () => void
}

export function Chip({ label, selected = false, onClick }: ChipProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`
        h-9 px-4 rounded-chip text-sm font-bold border-2 transition-colors
        ${selected
          ? 'bg-amber text-ink border-ink'
          : 'bg-card text-ink border-warmBorder hover:bg-paper'
        }
      `}
    >
      {label}
    </button>
  )
}

interface PillProps {
  label: string
  variant?: 'default' | 'amber' | 'teal' | 'muted'
  className?: string
}

export function Pill({ label, variant = 'default', className = '' }: PillProps) {
  const styles = {
    default: 'bg-card text-ink border-2 border-warmBorder',
    amber: 'bg-amber text-ink border-2 border-ink',
    teal: 'bg-teal text-card border-2 border-teal',
    muted: 'bg-paper text-muted border-2 border-warmBorder',
  }
  return (
    <span className={`inline-block rounded-chip px-3 py-1 text-xs font-bold ${styles[variant]} ${className}`}>
      {label}
    </span>
  )
}
