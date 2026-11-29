import React from 'react'
import Link from 'next/link'
import { PhirAanaLogo } from '@/src/components/PhirAanaLogo'

export function FinalCtaFooter() {
  return (
    <>
      <section className="bg-ink text-card py-20 md:py-24">
        <div className="max-w-[1180px] mx-auto px-6 md:px-10 text-center">
          <span className="text-xs font-bold tracking-[2px] uppercase text-amber block mb-4">Phir Aana</span>
          <h2 className="text-3xl md:text-[44px] md:leading-[52px] font-bold tracking-tight mb-4">There&apos;s always one more shop on your lane.</h2>
          <p className="text-base md:text-lg text-card/80 mb-8">Pay. Scan. Collect. Come again.</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/lane" className="px-7 h-14 rounded-btn inline-flex items-center justify-center font-bold text-ink bg-amber border-2 border-card">
              See my lane map
            </Link>
            <Link href="/merchant/new" className="px-7 h-14 rounded-btn inline-flex items-center justify-center font-bold text-card border-2 border-card">
              I&apos;m a shop owner
            </Link>
          </div>
        </div>
      </section>
      <footer className="bg-paper border-t-2 border-warmBorder py-10">
        <div className="max-w-[1180px] mx-auto px-6 md:px-10 flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
          <div>
            <PhirAanaLogo size="sm" />
            <p className="text-sm text-muted mt-2">A stamp after you pay, and a reason to come again.</p>
          </div>
          <p className="text-xs text-muted">Concept prototype, not affiliated with Paytm.</p>
        </div>
      </footer>
    </>
  )
}
