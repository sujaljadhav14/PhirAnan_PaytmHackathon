import Link from 'next/link'
import { LandingNav } from '@/src/components/landing/LandingNav'
import { HeroMapVisual } from '@/src/components/landing/HeroMapVisual'
import { TwoJourneysSection } from '@/src/components/landing/TwoJourneysSection'
import { HowItWorksSection } from '@/src/components/landing/HowItWorksSection'
import { LocalQuestSection } from '@/src/components/landing/LocalQuestSection'
import { MerchantsSection } from '@/src/components/landing/MerchantsSection'
import { FinalCtaFooter } from '@/src/components/landing/FinalCtaFooter'

// Landing page (the teammate's long layout, restyled to the Stitch "warm paper and ink"
// tokens). Pictures are drawings with made-up shops and carry a "Sample illustration"
// tag; the page shows no real data and makes no claims about sales.
export default function Home() {
  return (
    <div className="min-h-screen bg-paper text-ink overflow-x-hidden">
      <LandingNav />

      <main>
        <section className="bg-paper pt-12 pb-20 md:pt-20 md:pb-28">
          <div className="max-w-[1180px] mx-auto px-6 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            <div className="lg:col-span-6">
              <span className="text-xs font-bold tracking-[3px] uppercase text-teal block mb-5">Phir Aana · come again</span>
              <h1 className="text-[44px] leading-[50px] sm:text-[56px] sm:leading-[62px] lg:text-[64px] lg:leading-[70px] font-bold text-ink tracking-tight mb-4">
                Come again.
              </h1>
              <p className="text-xl sm:text-2xl leading-snug text-ink mb-4">Your lane has more to discover.</p>
              <p className="text-base sm:text-lg leading-relaxed text-muted max-w-lg mb-8">
                After you pay a small shop, scan once to collect a stamp. Find the other shops on your lane, and give the shops
                you love a reason to see you again.
              </p>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
                <Link href="/lane" className="px-7 h-14 rounded-btn font-bold text-ink bg-amber border-2 border-ink shadow-btn flex items-center justify-center">
                  Explore your lane
                </Link>
                <Link href="/merchant/new" className="px-7 h-14 rounded-btn font-bold text-ink bg-card border-2 border-ink flex items-center justify-center">
                  I&apos;m a shop owner
                </Link>
              </div>
            </div>
            <div className="lg:col-span-6">
              <HeroMapVisual />
            </div>
          </div>
        </section>

        <TwoJourneysSection />
        <HowItWorksSection />
        <LocalQuestSection />
        <MerchantsSection />
        <FinalCtaFooter />
      </main>
    </div>
  )
}
