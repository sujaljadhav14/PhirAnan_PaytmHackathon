'use client'
import React from 'react'
import Link from 'next/link'
import { MapPin, Award, TrendingUp, Sparkles, Repeat } from 'lucide-react'

export function TwoJourneysSection() {
  return (
    <section id="journeys" className="bg-alex-surface-low py-20 md:py-28">
      <div className="max-w-[1180px] mx-auto px-6 md:px-10">
        <div className="max-w-2xl mb-12 md:mb-16">
          <span className="font-publicSans text-xs font-semibold tracking-[0.2em] uppercase text-alex-gold block mb-3">
            TWO SIDES OF ONE NEIGHBOURHOOD
          </span>
          <h2 className="font-serif text-3xl md:text-[40px] md:leading-[48px] font-semibold text-alex-ink tracking-tight">
            Designed for the people who walk the lane, and the shops that anchor it.
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-10">
          {/* FOR CUSTOMERS */}
          <article className="bg-alex-surface-lowest rounded-2xl p-7 sm:p-9 flex flex-col justify-between">
            <div>
              <span className="font-publicSans text-[11px] font-semibold tracking-[0.18em] uppercase text-alex-gold block mb-3">
                FOR CUSTOMERS
              </span>
              <h3 className="font-serif text-2xl sm:text-[30px] sm:leading-[38px] font-semibold text-alex-ink tracking-tight mb-3">
                Discover. Collect. Come again.
              </h3>
              <p className="font-inter text-base leading-relaxed text-alex-muted mb-8">
                Your favourite local shops are waiting to be discovered. Explore nearby businesses,
                collect digital stamps and complete neighbourhood quests.
              </p>

              {/* Refined Customer Mobile Interface Mockup */}
              <div
                className="rounded-xl bg-alex-surface p-4 sm:p-5 mb-8 border border-alex-outline/15"
                aria-label="Customer mobile interface preview"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="font-publicSans text-[10px] font-semibold tracking-[0.16em] uppercase text-alex-muted">
                    LANE PASSPORT · PREVIEW
                  </span>
                  <span className="font-publicSans text-[10px] font-semibold px-2 py-0.5 rounded bg-alex-gold-soft text-alex-gold">
                    2 / 3 QUEST
                  </span>
                </div>

                {/* Mini map + 3 shops */}
                <div className="rounded-lg bg-alex-surface-lowest p-3.5 mb-3">
                  <div className="flex items-center justify-between text-xs font-inter text-alex-muted mb-2.5">
                    <span className="inline-flex items-center gap-1.5 font-medium text-alex-ink">
                      <MapPin className="w-3.5 h-3.5 text-alex-gold" />
                      Nearby on your lane
                    </span>
                    <span>3 shops</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="rounded-lg bg-alex-surface-low p-2.5">
                      <div className="w-6 h-6 rounded-full bg-alex-gold-soft text-alex-gold flex items-center justify-center font-serif text-xs font-bold mb-1.5">
                        S
                      </div>
                      <p className="font-inter text-[11px] font-semibold text-alex-ink truncate">
                        Sharma Tea
                      </p>
                      <p className="font-inter text-[10px] text-alex-gold">Stamped</p>
                    </div>
                    <div className="rounded-lg bg-alex-surface-low p-2.5">
                      <div className="w-6 h-6 rounded-full bg-alex-gold-soft text-alex-gold flex items-center justify-center font-serif text-xs font-bold mb-1.5">
                        M
                      </div>
                      <p className="font-inter text-[11px] font-semibold text-alex-ink truncate">
                        Meena Bakery
                      </p>
                      <p className="font-inter text-[10px] text-alex-gold">Stamped</p>
                    </div>
                    <div className="rounded-lg bg-alex-surface-high p-2.5">
                      <div className="w-6 h-6 rounded-full bg-alex-surface-lowest text-alex-ink flex items-center justify-center font-serif text-xs font-bold mb-1.5">
                        R
                      </div>
                      <p className="font-inter text-[11px] font-semibold text-alex-ink truncate">
                        Ravi Juice
                      </p>
                      <p className="font-inter text-[10px] text-alex-gold">Undiscovered</p>
                    </div>
                  </div>
                </div>

                {/* Quest progress bar */}
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <Award className="w-4 h-4 text-alex-gold shrink-0" />
                    <span className="font-inter text-xs font-medium text-alex-ink truncate">
                      Collect 1 more shop badge this week
                    </span>
                  </div>
                  <div className="w-20 h-1.5 rounded-full bg-alex-surface-high overflow-hidden shrink-0">
                    <div className="h-full w-2/3 rounded-full bg-alex-primary" />
                  </div>
                </div>
              </div>
            </div>

            <div>
              <Link
                href="/lane"
                className="inline-flex items-center justify-center px-6 py-3.5 rounded-lg font-inter text-sm font-semibold text-alex-ink bg-alex-surface-high hover:bg-alex-surface-dim transition-colors min-h-[48px]"
              >
                Explore as a customer →
              </Link>
            </div>
          </article>

          {/* FOR SHOP OWNERS */}
          <article className="bg-alex-surface-lowest rounded-2xl p-7 sm:p-9 flex flex-col justify-between">
            <div>
              <span className="font-publicSans text-[11px] font-semibold tracking-[0.18em] uppercase text-alex-gold block mb-3">
                FOR SHOP OWNERS
              </span>
              <h3 className="font-serif text-2xl sm:text-[30px] sm:leading-[38px] font-semibold text-alex-ink tracking-tight mb-3">
                Turn everyday visitors into regulars.
              </h3>
              <p className="font-inter text-base leading-relaxed text-alex-muted mb-8">
                Give your shop more visibility, attract new customers and discover smarter ways to
                grow with AI-powered business recommendations.
              </p>

              {/* Refined Merchant Interface Mockup */}
              <div
                className="rounded-xl bg-alex-surface p-4 sm:p-5 mb-8 border border-alex-outline/15"
                aria-label="Merchant interface preview"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="font-publicSans text-[10px] font-semibold tracking-[0.16em] uppercase text-alex-muted">
                    MERCHANT BRIEF · PREVIEW
                  </span>
                  <span className="font-publicSans text-[10px] font-semibold px-2 py-0.5 rounded bg-alex-gold-soft text-alex-gold">
                    OWNER CONTROLLED
                  </span>
                </div>

                {/* Discovery & Returning overview */}
                <div className="grid grid-cols-3 gap-2 mb-3">
                  <div className="rounded-lg bg-alex-surface-lowest p-3">
                    <div className="flex items-center gap-1.5 text-alex-muted mb-1">
                      <TrendingUp className="w-3.5 h-3.5 text-alex-gold" />
                      <span className="font-publicSans text-[10px] uppercase tracking-wider">
                        Discovery
                      </span>
                    </div>
                    <p className="font-inter text-xs font-semibold text-alex-ink">Lane map active</p>
                  </div>
                  <div className="rounded-lg bg-alex-surface-lowest p-3">
                    <div className="flex items-center gap-1.5 text-alex-muted mb-1">
                      <Repeat className="w-3.5 h-3.5 text-alex-gold" />
                      <span className="font-publicSans text-[10px] uppercase tracking-wider">
                        Regulars
                      </span>
                    </div>
                    <p className="font-inter text-xs font-semibold text-alex-ink">Repeat visits</p>
                  </div>
                  <div className="rounded-lg bg-alex-surface-lowest p-3">
                    <div className="flex items-center gap-1.5 text-alex-muted mb-1">
                      <Award className="w-3.5 h-3.5 text-alex-gold" />
                      <span className="font-publicSans text-[10px] uppercase tracking-wider">
                        Campaigns
                      </span>
                    </div>
                    <p className="font-inter text-xs font-semibold text-alex-ink">Return tracking</p>
                  </div>
                </div>

                {/* AI Recommendation Preview */}
                <div className="rounded-lg bg-alex-surface-lowest p-3.5 flex items-start gap-3">
                  <div className="w-7 h-7 rounded-lg bg-alex-gold-soft text-alex-gold flex items-center justify-center shrink-0 mt-0.5">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-publicSans text-[10px] font-semibold tracking-[0.14em] uppercase text-alex-gold">
                      AI GROWTH RECOMMENDATION
                    </p>
                    <p className="font-inter text-xs leading-relaxed text-alex-ink mt-0.5">
                      Invite regulars who have not visited recently during your quiet afternoon window.
                      You review and tap send.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <Link
                href="/merchant/new"
                className="inline-flex items-center justify-center px-6 py-3.5 rounded-lg font-inter text-sm font-semibold text-alex-ink bg-gradient-to-br from-alex-primary to-alex-primary-container hover:opacity-95 transition-opacity min-h-[48px]"
              >
                Grow my shop →
              </Link>
            </div>
          </article>
        </div>
      </div>
    </section>
  )
}
