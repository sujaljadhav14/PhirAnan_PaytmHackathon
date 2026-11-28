import Link from 'next/link'
import { LandingNav } from '@/src/components/landing/LandingNav'
import { HeroMapVisual } from '@/src/components/landing/HeroMapVisual'
import { TwoJourneysSection } from '@/src/components/landing/TwoJourneysSection'
import { HowItWorksSection } from '@/src/components/landing/HowItWorksSection'
import { LocalQuestSection } from '@/src/components/landing/LocalQuestSection'
import { MerchantsSection } from '@/src/components/landing/MerchantsSection'
import { FinalCtaFooter } from '@/src/components/landing/FinalCtaFooter'

export default function Home() {
  return (
    <div className="min-h-screen bg-alex-surface text-alex-ink font-inter overflow-x-hidden">
      <LandingNav />

      <main>
        {/* SECTION 1: HERO / FIRST SCREEN */}
        <section className="bg-alex-surface pt-12 pb-20 md:pt-20 md:pb-28">
          <div className="max-w-[1180px] mx-auto px-6 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            {/* Editorial Copy Column */}
            <div className="lg:col-span-6">
              <span className="font-publicSans text-xs font-bold tracking-[0.24em] uppercase text-alex-gold block mb-5">
                PHIR AANA
              </span>
              <h1 className="font-serif text-[44px] leading-[50px] sm:text-[56px] sm:leading-[62px] lg:text-[64px] lg:leading-[70px] font-semibold text-alex-ink tracking-tight mb-4">
                Come again.
              </h1>
              <p className="font-serif text-xl sm:text-2xl leading-snug text-alex-ink/90 mb-4">
                Your neighbourhood has more to discover.
              </p>
              <p className="font-inter text-base sm:text-lg leading-relaxed text-alex-muted max-w-lg mb-8">
                Discover local shops, collect experiences and make every neighbourhood visit count.
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
                <Link
                  href="/lane"
                  className="px-7 py-4 rounded-lg font-inter text-sm font-semibold text-alex-ink bg-gradient-to-br from-alex-primary to-alex-primary-container hover:opacity-95 transition-opacity min-h-[48px] flex items-center justify-center"
                >
                  Explore your neighbourhood
                </Link>
                <Link
                  href="/merchant/new"
                  className="px-7 py-4 rounded-lg font-inter text-sm font-semibold text-alex-ink bg-alex-surface-high hover:bg-alex-surface-dim transition-colors min-h-[48px] flex items-center justify-center"
                >
                  I&apos;m a shop owner
                </Link>
              </div>
            </div>

            {/* Product-Inspired Visual Column */}
            <div className="lg:col-span-6">
              <HeroMapVisual />
            </div>
          </div>
        </section>

        {/* SECTION 2: TWO DISTINCT JOURNEYS */}
        <TwoJourneysSection />

        {/* SECTION 3: HOW PHIR AANA WORKS */}
        <HowItWorksSection />

        {/* SECTION 4: THE LOCAL QUEST CONCEPT */}
        <LocalQuestSection />

        {/* SECTION 5: FOR LOCAL MERCHANTS */}
        <MerchantsSection />

        {/* SECTION 6: FINAL CTA & FOOTER */}
        <FinalCtaFooter />
      </main>
    </div>
  )
}
