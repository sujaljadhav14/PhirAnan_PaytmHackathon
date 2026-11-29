import React from 'react'
import { Wallet, QrCode, Stamp, RotateCcw } from 'lucide-react'

// Honest wording (CLAUDE.md rule 5): scan stamps are "claimed", never "verified".
const STEPS = [
  { number: '01', label: 'Pay', description: 'Pay the shop by UPI, the way you always do.', icon: Wallet },
  { number: '02', label: 'Scan', description: 'Scan the shop’s Phir Aana QR next to it. No app to install.', icon: QrCode },
  { number: '03', label: 'Collect', description: 'Collect a stamp: one per shop per day, claimed by your scan.', icon: Stamp },
  { number: '04', label: 'Come again', description: 'See your lane map, finish the weekly quest and earn the shop’s reward.', icon: RotateCcw },
]

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="bg-card py-20 md:py-28 border-t-2 border-warmBorder scroll-mt-20">
      <div className="max-w-[1180px] mx-auto px-6 md:px-10">
        <div className="max-w-2xl mb-12 md:mb-16">
          <span className="text-xs font-bold tracking-[2px] uppercase text-teal block mb-3">How Phir Aana works</span>
          <h2 className="text-3xl md:text-[40px] md:leading-[48px] font-bold text-ink tracking-tight">Every visit counts.</h2>
        </div>
        <ol className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {STEPS.map((step) => {
            const Icon = step.icon
            return (
              <li key={step.label} className="bg-paper border-2 border-warmBorder rounded-card p-6 shadow-card">
                <div className="flex items-center justify-between mb-5">
                  <span className="text-[13px] font-bold tracking-[2px] text-muted">{step.number}</span>
                  <div className="w-11 h-11 rounded-full bg-amber border-2 border-ink flex items-center justify-center text-ink">
                    <Icon className="w-5 h-5" />
                  </div>
                </div>
                <h3 className="text-lg font-bold text-ink mb-1.5">{step.label}</h3>
                <p className="text-sm leading-relaxed text-muted">{step.description}</p>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
