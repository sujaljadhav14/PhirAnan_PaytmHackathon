export default function LaneLoading() {
  return (
    <main
      aria-label="Loading lane passport"
      className="min-h-screen bg-paper text-ink px-4 py-6"
    >
      <div className="max-w-[480px] mx-auto flex flex-col gap-4 animate-pulse">
        <div className="flex items-center justify-between pt-2">
          <div className="h-6 w-36 rounded-full bg-warmBorder" />
          <div className="h-8 w-20 rounded-full bg-amber/40" />
        </div>
        <div className="h-64 rounded-card bg-card border-2 border-warmBorder" />
        <div className="rounded-card bg-card border-2 border-warmBorder p-4 flex flex-col gap-3">
          <div className="h-4 w-44 rounded-full bg-warmBorder" />
          <div className="h-4 w-full rounded-full bg-warmBorder/70" />
          <div className="h-4 w-3/4 rounded-full bg-warmBorder/70" />
        </div>
      </div>
    </main>
  )
}
