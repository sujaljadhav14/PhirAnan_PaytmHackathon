'use client'
import React, { useState } from 'react'
import { MapPin, Check } from 'lucide-react'

const SHOPS = [
  {
    id: 'sharma',
    name: 'Sharma Tea Stall',
    category: 'Tea & snacks',
    collected: true,
    posClass: 'top-[38px] left-[28px] sm:left-[44px]',
  },
  {
    id: 'meena',
    name: 'Meena Bakery',
    category: 'Bakery',
    collected: true,
    posClass: 'top-[142px] right-[26px] sm:right-[44px]',
  },
  {
    id: 'ravi',
    name: 'Ravi Juice',
    category: 'Fresh juice',
    collected: false,
    posClass: 'bottom-[110px] left-[52px] sm:left-[72px]',
  },
]

export function LocalQuestSection() {
  const [selectedShop, setSelectedShop] = useState<string>('ravi')
  const active = SHOPS.find((s) => s.id === selectedShop) ?? SHOPS[2]

  return (
    <section id="local-quest" className="bg-alex-surface py-20 md:py-28">
      <div className="max-w-[1180px] mx-auto px-6 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
        {/* Editorial copy */}
        <div className="lg:col-span-5">
          <span className="font-publicSans text-xs font-semibold tracking-[0.2em] uppercase text-alex-gold block mb-3">
            THE LOCAL QUEST CONCEPT
          </span>
          <h2 className="font-serif text-3xl md:text-[40px] md:leading-[48px] font-semibold text-alex-ink tracking-tight mb-4">
            Your neighbourhood. Your next quest.
          </h2>
          <p className="font-inter text-lg leading-relaxed text-alex-ink mb-4">
            Turn everyday shopping into an exploration experience.
          </p>
          <p className="font-inter text-base leading-relaxed text-alex-muted">
            Discover businesses you might have walked past a hundred times.
          </p>
        </div>

        {/* Product mockup of Marol Lane */}
        <div className="lg:col-span-7">
          <div
            className="rounded-2xl bg-alex-surface-lowest p-5 sm:p-7"
            style={{ boxShadow: '0 24px 48px rgba(22, 25, 34, 0.06)' }}
            aria-label="Marol Lane neighbourhood map mockup"
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
              <div>
                <span className="font-publicSans text-[11px] font-semibold tracking-[0.18em] uppercase text-alex-gold block">
                  MAROL LANE
                </span>
                <p className="font-inter text-xs text-alex-muted mt-0.5">
                  Select a marker to inspect a shop on the lane
                </p>
              </div>
              <span className="font-publicSans text-[11px] font-semibold px-2.5 py-1 rounded bg-alex-gold-soft text-alex-gold">
                2 OF 3 SHOPS
              </span>
            </div>

            {/* Map canvas */}
            <div className="relative h-[320px] sm:h-[360px] rounded-xl bg-alex-surface-low overflow-hidden">
              <svg
                className="absolute inset-0 w-full h-full"
                viewBox="0 0 600 360"
                fill="none"
                aria-hidden="true"
              >
                <rect x="28" y="24" width="164" height="102" rx="12" fill="#EAE6DC" />
                <rect x="218" y="24" width="180" height="86" rx="12" fill="#FFFFFF" />
                <rect x="424" y="24" width="148" height="122" rx="12" fill="#EAE6DC" />
                <rect x="28" y="152" width="140" height="106" rx="12" fill="#FFFFFF" />
                <rect x="194" y="138" width="204" height="114" rx="12" fill="#EAE6DC" />
                <rect x="424" y="170" width="148" height="92" rx="12" fill="#FFFFFF" />
                <path
                  d="M126 74 C 210 120, 340 110, 456 176 C 360 220, 220 220, 148 242"
                  stroke="#F2A33A"
                  strokeOpacity="0.65"
                  strokeWidth="2.5"
                  strokeDasharray="6 6"
                  strokeLinecap="round"
                />
              </svg>

              {/* Shop Markers */}
              {SHOPS.map((shop) => {
                const isSelected = shop.id === active.id
                return (
                  <button
                    key={shop.id}
                    type="button"
                    onClick={() => setSelectedShop(shop.id)}
                    className={`absolute ${shop.posClass} flex items-center gap-2 px-3 py-2 rounded-xl transition-all cursor-pointer min-h-[44px] ${
                      isSelected
                        ? 'bg-alex-primary text-alex-ink'
                        : 'bg-alex-surface-lowest/95 text-alex-ink hover:bg-alex-surface-lowest'
                    }`}
                    style={{ boxShadow: '0 10px 24px rgba(22, 25, 34, 0.08)' }}
                  >
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                        shop.collected
                          ? isSelected
                            ? 'bg-white text-alex-ink'
                            : 'bg-alex-gold-soft text-alex-gold'
                          : isSelected
                          ? 'bg-white text-alex-ink'
                          : 'bg-alex-surface-high text-alex-gold'
                      }`}
                    >
                      {shop.collected ? <Check className="w-3.5 h-3.5" /> : <MapPin className="w-3.5 h-3.5" />}
                    </span>
                    <span className="font-inter text-xs font-semibold whitespace-nowrap">
                      {shop.name}
                    </span>
                  </button>
                )
              })}

              {/* Customer location marker */}
              <div
                className="absolute top-[156px] left-[45%] flex items-center justify-center w-10 h-10 pointer-events-none"
                aria-label="Customer location marker"
              >
                <span className="absolute w-9 h-9 rounded-full bg-alex-primary/15 animate-ping motion-reduce:animate-none" />
                <span className="relative w-3.5 h-3.5 rounded-full bg-alex-primary ring-4 ring-white" />
              </div>

              {/* Quest Panel */}
              <div
                className="absolute bottom-3.5 inset-x-3.5 rounded-xl bg-alex-surface-lowest/90 backdrop-blur-[20px] p-4 border border-alex-outline/15"
                style={{ boxShadow: '0 12px 32px rgba(22, 25, 34, 0.08)' }}
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-2.5">
                  <div>
                    <span className="font-publicSans text-[10px] font-semibold tracking-[0.16em] uppercase text-alex-gold block">
                      ACTIVE QUEST · {active.name.toUpperCase()}
                    </span>
                    <p className="font-serif text-base sm:text-lg font-semibold text-alex-ink">
                      Visit one more shop on your lane
                    </p>
                  </div>
                  <span className="font-publicSans text-xs font-semibold text-alex-gold shrink-0">
                    67% complete
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-alex-surface-high overflow-hidden">
                  <div className="h-full w-2/3 rounded-full bg-gradient-to-r from-alex-primary to-alex-primary-container transition-all duration-500" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
