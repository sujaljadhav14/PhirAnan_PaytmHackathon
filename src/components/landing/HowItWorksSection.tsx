'use client'
import React from 'react'
import { Compass, Store, Stamp, RotateCcw } from 'lucide-react'

const STEPS = [
  {
    number: '01',
    label: 'EXPLORE',
    description: 'Discover local shops around your neighbourhood.',
    icon: Compass,
  },
  {
    number: '02',
    label: 'VISIT',
    description: 'Walk into a participating shop and make an eligible purchase.',
    icon: Store,
  },
  {
    number: '03',
    label: 'COLLECT',
    description: 'Unlock unique digital shop stamps through verified eligible Paytm transactions.',
    icon: Stamp,
  },
  {
    number: '04',
    label: 'RETURN',
    description: 'Complete quests, discover more shops and unlock new achievements.',
    icon: RotateCcw,
  },
]

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="bg-alex-surface-lowest py-20 md:py-28">
      <div className="max-w-[1180px] mx-auto px-6 md:px-10">
        <div className="max-w-2xl mb-14 md:mb-16">
          <span className="font-publicSans text-xs font-semibold tracking-[0.2em] uppercase text-alex-gold block mb-3">
            HOW PHIR AANA WORKS
          </span>
          <h2 className="font-serif text-3xl md:text-[40px] md:leading-[48px] font-semibold text-alex-ink tracking-tight">
            Every visit becomes an adventure.
          </h2>
        </div>

        {/* Horizontal editorial sequence on desktop, vertical on mobile */}
        <ol className="grid grid-cols-1 md:grid-cols-4 gap-8 md:gap-6">
          {STEPS.map((step) => {
            const Icon = step.icon
            return (
              <li
                key={step.label}
                className="flex flex-col justify-between bg-alex-surface rounded-2xl p-6 sm:p-7"
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <span className="font-publicSans text-xs font-semibold tracking-[0.18em] text-alex-gold">
                      {step.number}
                    </span>
                    <div className="w-9 h-9 rounded-lg bg-alex-gold-soft flex items-center justify-center text-alex-gold">
                      <Icon className="w-4 h-4" strokeWidth={1.8} />
                    </div>
                  </div>
                  <h3 className="font-publicSans text-xs font-bold tracking-[0.2em] uppercase text-alex-ink mb-2.5">
                    {step.label}
                  </h3>
                  <p className="font-inter text-[15px] leading-relaxed text-alex-muted">
                    {step.description}
                  </p>
                </div>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
