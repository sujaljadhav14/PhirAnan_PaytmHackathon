'use client'
// Ribbon — shows "SAMPLE UI FIXTURE — not real data" in amber when mock data is in use.

export function Ribbon({ message = 'SAMPLE UI FIXTURE — not real data' }: { message?: string }) {
  return (
    <div
      className="w-full bg-amber text-ink text-xs font-bold text-center py-2 px-4 tracking-wide"
      role="alert"
      aria-label={message}
    >
      {message}
    </div>
  )
}
