'use client'
import React from 'react'
import Link from 'next/link'
import { PhirAanaLogo } from '@/src/components/PhirAanaLogo'

export function FinalCtaFooter() {
  return (
    <>
      {/* SECTION 6: FINAL CTA */}
      <section className="bg-alex-surface-lowest py-20 md:py-28">
        <div className="max-w-[820px] mx-auto px-6 md:px-10 text-center">
          <span className="font-publicSans text-xs font-semibold tracking-[0.2em] uppercase text-alex-gold block mb-4">
            PHIR AANA
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl md:text-[44px] md:leading-[52px] font-semibold text-alex-ink tracking-tight mb-4">
            There&apos;s always somewhere new to discover.
          </h2>
          <p className="font-inter text-base sm:text-lg text-alex-muted mb-9">
            Explore your neighbourhood. Support local businesses. Come again.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <Link
              href="/lane"
              className="w-full sm:w-auto px-8 py-4 rounded-lg font-inter text-sm font-semibold text-alex-ink bg-gradient-to-br from-alex-primary to-alex-primary-container hover:opacity-95 transition-opacity min-h-[48px] flex items-center justify-center"
            >
              Start exploring
            </Link>
            <Link
              href="/merchant/new"
              className="w-full sm:w-auto px-8 py-4 rounded-lg font-inter text-sm font-semibold text-alex-ink bg-alex-surface-high hover:bg-alex-surface-dim transition-colors min-h-[48px] flex items-center justify-center"
            >
              I&apos;m a shop owner
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-alex-surface-low py-12">
        <div className="max-w-[1180px] mx-auto px-6 md:px-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <PhirAanaLogo size="md" />
            <p className="font-inter text-sm text-alex-muted mt-2">
              Making local commerce more discoverable.
            </p>
          </div>
          <p className="font-inter text-xs text-alex-muted max-w-md md:text-right">
            Concept prototype developed for a Paytm hackathon. Not affiliated with or endorsed by
            Paytm.
          </p>
        </div>
      </footer>
    </>
  )
}
