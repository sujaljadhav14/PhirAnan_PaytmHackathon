'use client'
// Ribbons (CLAUDE.md rules 1 and 2):
// - Ribbon: "SAMPLE UI FIXTURE — not real data" on screens that still show mock data from src/lib/mock/.
// - DataRibbon: "SAMPLE DATA — not real customers" whenever the API says data_mode = sample_mixed.

export function Ribbon({ message = 'SAMPLE UI FIXTURE — not real data' }: { message?: string }) {
  return (
    <div
      className="w-full bg-amber text-ink text-xs font-bold text-center py-2 px-4 tracking-wide"
      role="note"
      aria-label={message}
    >
      {message}
    </div>
  )
}

export function DataRibbon({ mode }: { mode: 'live' | 'sample_mixed' | null | undefined }) {
  if (mode !== 'sample_mixed') return null
  return <Ribbon message="SAMPLE DATA — not real customers" />
}
