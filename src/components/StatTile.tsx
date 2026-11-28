'use client'

interface StatTileProps {
  value: number | string
  label: string
}

export function StatTile({ value, label }: StatTileProps) {
  return (
    <div
      className="bg-card rounded-card p-[14px] flex flex-col justify-between border-2 border-warmBorder"
      style={{ boxShadow: '4px 4px 0px rgba(16, 26, 43, 0.06)' }}
    >
      <span className="text-[32px] leading-[36px] font-bold text-ink">{value}</span>
      <span className="text-[13px] leading-[18px] text-muted font-medium mt-1">{label}</span>
    </div>
  )
}
