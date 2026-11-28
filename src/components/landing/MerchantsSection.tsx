'use client'
import React from 'react'
import Link from 'next/link'
import { Compass, Sparkles, SlidersHorizontal } from 'lucide-react'

const BENEFITS = [
  {
    title: 'MORE DISCOVERABILITY',
    description: 'Get discovered by customers exploring your neighbourhood.',
    icon: Compass,
  },
  {
    title: 'SMARTER GROWTH',
    description: 'Receive AI-powered recommendations based on available business insights.',
    icon: Sparkles,
  },
  {
    title: 'STRONGER CUSTOMER RELATIONSHIPS',
    description:
      'Encourage repeat visits through merchant-controlled campaigns and digital loyalty experiences.',
    icon: SlidersHorizontal,
  },
]

export function MerchantsSection() {
  return (
    <section id="merchants" className="bg-alex-surface-high py-20 md:py-28">
      <div className="max-w-[1180px] mx-auto px-6 md:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start mb-12">
          <div className="lg:col-span-7">
            <span className="font-publicSans text-xs font-semibold tracking-[0.2em] uppercase text-alex-gold block mb-3">
              FOR LOCAL MERCHANTS
            </span>
            <h2 className="font-serif text-3xl md:text-[40px] md:leading-[48px] font-semibold text-alex-ink tracking-tight mb-4">
              Small shops deserve bigger opportunities.
            </h2>
            <p className="font-inter text-base md:text-lg leading-relaxed text-alex-muted max-w-2xl">
              Phir Aana helps neighbourhood businesses become easier to discover, attract new
              customers and encourage repeat visits.
            </p>
          </div>

          <div className="lg:col-span-5 lg:pt-8">
            <div className="bg-alex-surface-lowest rounded-xl p-6">
              <p className="font-publicSans text-[11px] font-semibold tracking-[0.16em] uppercase text-alex-gold mb-2">
                MERCHANT CONTROL
              </p>
              <p className="font-inter text-sm leading-relaxed text-alex-muted">
                You always control your own campaigns, messaging cadence and reward budgets. Phir
                Aana never requires free giveaways or unlimited discounts.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {BENEFITS.map((benefit) => {
            const Icon = benefit.icon
            return (
              <div
                key={benefit.title}
                className="bg-alex-surface-lowest rounded-2xl p-7 flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-lg bg-alex-gold-soft flex items-center justify-center text-alex-gold mb-5">
                    <Icon className="w-5 h-5" strokeWidth={1.8} />
                  </div>
                  <h3 className="font-publicSans text-xs font-bold tracking-[0.18em] uppercase text-alex-ink mb-3">
                    {benefit.title}
                  </h3>
                  <p className="font-inter text-[15px] leading-relaxed text-alex-muted">
                    {benefit.description}
                  </p>
                </div>
              </div>
            )
          })}
        </div>

        <div>
          <Link
            href="/merchant/new"
            className="inline-flex items-center justify-center px-7 py-4 rounded-lg font-inter text-sm font-semibold text-alex-ink bg-gradient-to-br from-alex-primary to-alex-primary-container hover:opacity-95 transition-opacity min-h-[48px]"
          >
            Grow your shop with Phir Aana →
          </Link>
        </div>
      </div>
    </section>
  )
}
