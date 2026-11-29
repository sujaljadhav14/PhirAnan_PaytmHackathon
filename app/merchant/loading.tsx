export default function MerchantLoading() {
  return (
    <main
      aria-label="Loading merchant dashboard"
      className="min-h-screen bg-paper text-ink px-4 py-6 lg:px-8"
    >
      <div className="max-w-3xl mx-auto flex flex-col gap-5 animate-pulse">
        <div className="flex items-center justify-between pt-2">
          <div className="flex flex-col gap-2">
            <div className="h-3 w-24 rounded-full bg-amber/40" />
            <div className="h-7 w-48 rounded-full bg-warmBorder" />
          </div>
          <div className="h-10 w-24 rounded-btn bg-card border border-warmBorder" />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="h-24 rounded-card bg-card border-2 border-warmBorder p-4 flex flex-col justify-between">
            <div className="h-3 w-20 rounded-full bg-warmBorder" />
            <div className="h-7 w-12 rounded-full bg-warmBorder" />
          </div>
          <div className="h-24 rounded-card bg-card border-2 border-warmBorder p-4 flex flex-col justify-between">
            <div className="h-3 w-24 rounded-full bg-warmBorder" />
            <div className="h-7 w-14 rounded-full bg-warmBorder" />
          </div>
        </div>

        <div className="rounded-card bg-card border-2 border-warmBorder p-5 flex flex-col gap-3">
          <div className="h-4 w-36 rounded-full bg-warmBorder" />
          <div className="h-4 w-full rounded-full bg-warmBorder/70" />
          <div className="h-4 w-5/6 rounded-full bg-warmBorder/70" />
          <div className="h-11 w-40 rounded-btn bg-amber/30 mt-2" />
        </div>
      </div>
    </main>
  )
}
