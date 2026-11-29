import React from 'react'
import Link from 'next/link'
import { MapPin, Sparkles, BarChart3, Lock } from 'lucide-react'

// No promises about sales or growth (CLAUDE.md rule 5): describe what the tool does.
const BENEFITS = [
  { title: 'Found on the lane', description: 'Your shop appears on the lane maps of customers nearby, with your own reward.', icon: MapPin },
  {
    title: 'A daily plan',
    description: 'Up to three customers to invite back each day, with the reason for each and a message ready in their language.',
    icon: Sparkles,
  },
  {
    title: 'An honest scoreboard',
    description: 'Stamps, regulars, and who came back within 7 days of a message. A count, not a promise.',
    icon: BarChart3,
  },
]

export function MerchantsSection() {
  return (
    <section id="merchants" className="bg-card py-20 md:py-28 border-t-2 border-warmBorder scroll-mt-20">
      <div className="max-w-[1180px] mx-auto px-6 md:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 mb-12 md:mb-16 items-end">
          <div className="lg:col-span-7">
            <span className="text-xs font-bold tracking-[2px] uppercase text-teal block mb-3">For local shops</span>
            <h2 className="text-3xl md:text-[40px] md:leading-[48px] font-bold text-ink tracking-tight mb-4">
              The &ldquo;what next&rdquo; after the payment alert.
            </h2>
            <p className="text-base md:text-lg text-muted leading-relaxed">
              A payment alert tells you that someone paid. Phir Aana helps you remember them, invite them back and meet the
              customers of the shops next door.
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className="bg-paper border-2 border-warmBorder rounded-card p-5 shadow-card">
              <p className="text-[11px] font-bold tracking-[2px] uppercase text-teal mb-2 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5" /> You stay in control
              </p>
              <p className="text-sm text-ink leading-relaxed">
                You set your own reward. Customers choose to get offers from your shop only, and can stop any time. Every
                message opens in your WhatsApp and you tap send: nothing goes out by itself.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-12">
          {BENEFITS.map(({ title, description, icon: Icon }) => (
            <div key={title} className="bg-paper border-2 border-warmBorder rounded-card p-6 shadow-card">
              <div className="w-11 h-11 rounded-full bg-amber border-2 border-ink flex items-center justify-center text-ink mb-5">
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-ink mb-1.5">{title}</h3>
              <p className="text-sm leading-relaxed text-muted">{description}</p>
            </div>
          ))}
        </div>

        <Link href="/merchant/new" className="inline-flex items-center justify-center px-6 h-14 rounded-btn text-base font-bold text-card bg-ink shadow-btn">
          Set up my shop →
        </Link>
      </div>
    </section>
  )
}
