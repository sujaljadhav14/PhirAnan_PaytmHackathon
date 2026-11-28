import Link from 'next/link'

export default function Home() {
  return (
    <main className="min-h-screen bg-paper flex flex-col items-center justify-center px-6">
      <div className="w-full max-w-sm flex flex-col gap-6">
        {/* Brand */}
        <div className="text-center mb-2">
          <span className="text-teal text-xs font-bold tracking-[2px] uppercase block">PHIR AANA</span>
          <h1 className="text-ink font-bold text-[34px] leading-[42px] tracking-tight mt-2">
            Come again.
          </h1>
          <p className="text-muted text-[15px] leading-snug mt-2">
            Collect stamps from your favourite local shops. <br />
            Get rewarded for coming back.
          </p>
        </div>

        {/* Customer CTA */}
        <div
          className="bg-card border-2 border-warmBorder rounded-card p-5 flex flex-col gap-3"
          style={{ boxShadow: '4px 4px 0px rgba(16, 26, 43, 0.08)' }}
        >
          <div>
            <span className="text-teal text-xs font-bold tracking-[2px] uppercase">FOR CUSTOMERS</span>
            <p className="text-ink font-bold text-base mt-1">Just paid at a local shop?</p>
            <p className="text-muted text-sm mt-0.5">Scan the shop&apos;s Phir Aana QR code to collect your stamp.</p>
          </div>
          <Link
            href="/j/SHARMA"
            className="h-12 bg-paper border-2 border-warmBorder rounded-btn flex items-center justify-center font-bold text-sm text-ink hover:bg-warmBorder/20 transition-colors"
          >
            See a sample shop →
          </Link>
        </div>

        {/* Merchant CTA */}
        <div
          className="bg-ink border-2 border-ink rounded-card p-5 flex flex-col gap-3"
          style={{ boxShadow: '4px 4px 0px rgba(16, 26, 43, 0.15)' }}
        >
          <div>
            <span className="text-amber text-xs font-bold tracking-[2px] uppercase">FOR SHOP OWNERS</span>
            <p className="text-card font-bold text-base mt-1">Grow your regulars.</p>
            <p className="text-card/70 text-sm mt-0.5">Set up in 2 minutes. No app. No fees.</p>
          </div>
          <Link
            href="/merchant/new"
            className="h-12 bg-amber border-2 border-amber rounded-btn flex items-center justify-center font-bold text-sm text-ink hover:bg-amber/90 transition-colors"
            style={{ boxShadow: '2px 2px 0px rgba(16, 26, 43, 0.15)' }}
          >
            Set up my shop →
          </Link>
          <Link
            href="/merchant"
            className="text-center text-card/60 text-sm underline"
          >
            Open my dashboard
          </Link>
        </div>

        {/* Footer */}
        <p className="text-center text-muted text-xs">
          Concept prototype, not affiliated with Paytm.
        </p>
      </div>
    </main>
  )
}
