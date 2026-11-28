import Link from 'next/link'
import { QrCode, Store, ArrowRight } from 'lucide-react'
import { PhirAanaLogo } from '@/src/components/PhirAanaLogo'

// Small landing (docs/UI_SPEC.md §4): two doors, nothing else.
// No numbers, no claims: this page shows no data at all.
export default function Home() {
  return (
    <main className="min-h-screen bg-paper flex flex-col max-w-[480px] mx-auto px-6 pt-8 pb-6">
      <PhirAanaLogo size="sm" />

      <div className="mt-10">
        <h1 className="text-ink font-bold text-headline-lg-mobile tracking-tight">Come again.</h1>
        <p className="text-muted text-body-lg mt-2">
          Collect a stamp after you pay at a small shop. The shop remembers you and invites you back.
        </p>
      </div>

      <div className="flex flex-col gap-4 mt-8">
        {/* Customer door */}
        <div className="bg-card border-2 border-warmBorder rounded-card p-5 shadow-card">
          <div className="flex items-center gap-3">
            <span className="w-12 h-12 rounded-full bg-amber border-2 border-ink flex items-center justify-center shrink-0">
              <QrCode className="w-6 h-6 text-ink" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-ink font-bold text-title-md">I&apos;m a customer</h2>
              <p className="text-muted text-body-md">Scan the Phir Aana QR at a shop after you pay.</p>
            </div>
          </div>
          <Link
            href="/lane"
            className="mt-4 min-h-[48px] w-full rounded-btn border-2 border-ink bg-card text-ink font-bold flex items-center justify-center gap-2"
          >
            See my lane map <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        {/* Merchant door */}
        <div className="bg-card border-2 border-warmBorder rounded-card p-5 shadow-card">
          <div className="flex items-center gap-3">
            <span className="w-12 h-12 rounded-full bg-teal flex items-center justify-center shrink-0">
              <Store className="w-6 h-6 text-card" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-ink font-bold text-title-md">I own a shop</h2>
              <p className="text-muted text-body-md">Scan your Paytm QR to set up your shop.</p>
            </div>
          </div>
          <Link
            href="/merchant/new"
            className="mt-4 h-14 w-full rounded-btn bg-ink text-card font-bold flex items-center justify-center shadow-btn"
          >
            Set up my shop
          </Link>
          <Link href="/merchant" className="mt-3 min-h-[48px] w-full text-muted text-sm underline flex items-center justify-center">
            Open my dashboard
          </Link>
        </div>
      </div>

      <footer className="mt-auto pt-10 text-center">
        <p className="text-muted text-xs">Concept prototype, not affiliated with Paytm.</p>
      </footer>
    </main>
  )
}
