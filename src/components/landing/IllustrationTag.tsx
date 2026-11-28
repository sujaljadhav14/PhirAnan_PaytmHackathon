// Marks every landing-page picture as a drawing with made-up shops (rules 1 and 2).
export function IllustrationTag({ className = '' }: { className?: string }) {
  return (
    <span
      className={`inline-block bg-amber text-ink text-[10px] font-bold uppercase tracking-[1.5px] rounded-chip px-2.5 py-1 border-2 border-ink ${className}`}
    >
      Sample illustration — not real data
    </span>
  )
}
