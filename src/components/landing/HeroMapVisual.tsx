'use client'
import React from 'react'
import { Coffee, Croissant, Citrus, Compass } from 'lucide-react'

export function HeroMapVisual() {
  return (
    <div
      className="relative w-full max-w-[520px] mx-auto rounded-2xl bg-alex-surface-low p-5 sm:p-6 overflow-hidden"
      style={{ boxShadow: '0 24px 48px rgba(22, 25, 34, 0.06)' }}
      aria-label="Stylized neighbourhood map showing a tea stall, bakery, juice shop, collectible badges and quest progress"
    >
      {/* Top archival metadata bar */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-alex-primary" />
          <span className="font-publicSans text-[11px] font-semibold tracking-[0.16em] uppercase text-alex-muted">
            NEIGHBOURHOOD ATLAS · MAROL
          </span>
        </div>
        <span className="font-publicSans text-[11px] font-semibold tracking-[0.1em] uppercase px-2.5 py-1 rounded-md bg-alex-gold-soft text-alex-gold">
          2 / 3 COLLECTED
        </span>
      </div>

      {/* Stylized editorial map canvas */}
      <div className="relative h-[300px] sm:h-[340px] rounded-xl bg-alex-surface-lowest overflow-hidden border border-alex-outline/15">
        {/* Subtle SVG street geometry */}
        <svg
          className="absolute inset-0 w-full h-full"
          viewBox="0 0 480 340"
          fill="none"
          aria-hidden="true"
        >
          {/* Tonal city blocks */}
          <rect x="24" y="22" width="128" height="82" rx="10" fill="#F4F1EA" />
          <rect x="176" y="22" width="144" height="72" rx="10" fill="#F4F1EA" />
          <rect x="344" y="22" width="112" height="94" rx="10" fill="#EAE6DC" />
          <rect x="24" y="130" width="114" height="104" rx="10" fill="#EAE6DC" />
          <rect x="164" y="118" width="156" height="98" rx="10" fill="#F4F1EA" />
          <rect x="344" y="138" width="112" height="98" rx="10" fill="#F4F1EA" />
          <rect x="24" y="254" width="160" height="64" rx="10" fill="#F4F1EA" />
          <rect x="208" y="242" width="248" height="76" rx="10" fill="#EAE6DC" />

          {/* Connecting walking path */}
          <path
            d="M112 96 C 150 140, 210 120, 246 168 C 282 216, 330 198, 376 156"
            stroke="#F2A33A"
            strokeOpacity="0.65"
            strokeWidth="2.5"
            strokeDasharray="6 6"
            strokeLinecap="round"
          />
        </svg>

        {/* Marker 1: Tea Stall (Collected) */}
        <div className="absolute top-[52px] left-[44px] sm:left-[58px] flex flex-col items-center">
          <div
            className="w-11 h-11 rounded-full bg-alex-gold-soft text-alex-gold flex items-center justify-center border border-alex-gold/30 transition-transform duration-500 hover:scale-105"
            style={{ boxShadow: '0 8px 20px rgba(109, 94, 0, 0.12)' }}
          >
            <Coffee className="w-5 h-5" strokeWidth={1.8} />
          </div>
          <div className="mt-1.5 px-2.5 py-1 rounded-md bg-alex-surface-lowest/95 backdrop-blur-sm border border-alex-outline/15">
            <span className="font-inter text-[11px] font-semibold text-alex-ink whitespace-nowrap">
              Tea Stall
            </span>
          </div>
        </div>

        {/* Marker 2: Bakery (Collected) */}
        <div className="absolute top-[134px] left-[188px] sm:left-[210px] flex flex-col items-center">
          <div
            className="w-11 h-11 rounded-full bg-alex-gold-soft text-alex-gold flex items-center justify-center border border-alex-gold/30 transition-transform duration-500 hover:scale-105"
            style={{ boxShadow: '0 8px 20px rgba(109, 94, 0, 0.12)' }}
          >
            <Croissant className="w-5 h-5" strokeWidth={1.8} />
          </div>
          <div className="mt-1.5 px-2.5 py-1 rounded-md bg-alex-surface-lowest/95 backdrop-blur-sm border border-alex-outline/15">
            <span className="font-inter text-[11px] font-semibold text-alex-ink whitespace-nowrap">
              Bakery
            </span>
          </div>
        </div>

        {/* Marker 3: Juice Shop (Next to discover) */}
        <div className="absolute top-[102px] right-[32px] sm:right-[44px] flex flex-col items-center">
          <div
            className="w-11 h-11 rounded-full bg-alex-surface-lowest text-alex-gold flex items-center justify-center border border-alex-primary/60 transition-transform duration-500 hover:scale-105"
            style={{ boxShadow: '0 8px 20px rgba(242, 163, 58, 0.18)' }}
          >
            <Citrus className="w-5 h-5" strokeWidth={1.8} />
          </div>
          <div className="mt-1.5 px-2.5 py-1 rounded-md bg-alex-surface-lowest/95 backdrop-blur-sm border border-alex-outline/15">
            <span className="font-inter text-[11px] font-semibold text-alex-gold whitespace-nowrap">
              Juice Shop · Next
            </span>
          </div>
        </div>

        {/* Customer Location Indicator */}
        <div
          className="absolute bottom-[68px] left-[138px] sm:left-[156px] flex items-center justify-center w-10 h-10"
          aria-label="Your location"
        >
          <span className="absolute w-9 h-9 rounded-full bg-alex-primary/25 animate-ping motion-reduce:animate-none" />
          <span className="relative w-3.5 h-3.5 rounded-full bg-alex-primary ring-4 ring-white" />
        </div>

        {/* Floating Quest Progress Pill */}
        <div
          className="absolute bottom-3.5 inset-x-3.5 rounded-xl bg-alex-surface-lowest/85 backdrop-blur-[20px] px-4 py-3 border border-alex-outline/15 flex items-center justify-between gap-4"
          style={{ boxShadow: '0 12px 28px rgba(22, 25, 34, 0.08)' }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-alex-gold-soft flex items-center justify-center text-alex-gold shrink-0">
              <Compass className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="font-publicSans text-[10px] font-semibold tracking-[0.14em] uppercase text-alex-gold">
                LANE QUEST
              </p>
              <p className="font-inter text-xs sm:text-[13px] font-medium text-alex-ink truncate">
                Visit one more shop to complete this lane
              </p>
            </div>
          </div>
          <div className="w-16 sm:w-20 h-1.5 rounded-full bg-alex-surface-high overflow-hidden shrink-0">
            <div className="h-full w-2/3 rounded-full bg-alex-primary" />
          </div>
        </div>
      </div>

      {/* Collectible Badges Strip */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <span className="font-publicSans text-[11px] tracking-[0.12em] uppercase text-alex-muted">
          SHOP COLLECTIBLES
        </span>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-alex-surface-lowest text-alex-ink font-inter text-xs font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-alex-gold" />
            Chai Stamp
          </span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-alex-surface-lowest text-alex-ink font-inter text-xs font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-alex-gold" />
            Bakery Seal
          </span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-alex-surface-high text-alex-muted font-inter text-xs font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-alex-muted/40" />
            Juice Badge
          </span>
        </div>
      </div>
    </div>
  )
}
