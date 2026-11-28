'use client'
import React from 'react'
import Link from 'next/link'
import { MapPin, CloudRain, User } from 'lucide-react'
import { PhirAanaLogo } from '@/src/components/PhirAanaLogo'

interface QuestHeaderProps {
  collected: number
  total: number
  weatherSummary: string | null
}

export function QuestHeader({ collected, total, weatherSummary }: QuestHeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-alex-surface-lowest/90 backdrop-blur-[20px]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        {/* Left: Brand + Location */}
        <div className="flex items-center gap-3 sm:gap-5 min-w-0">
          <Link href="/" className="shrink-0" aria-label="Phir Aana home">
            <PhirAanaLogo size="xs" wordmarkCase="upper" />
          </Link>

          <div className="hidden sm:flex items-center gap-1.5 text-alex-muted min-w-0">
            <MapPin className="w-3.5 h-3.5 text-[#094CB2] shrink-0" />
            <span className="font-inter text-xs sm:text-sm font-medium text-alex-ink truncate">
              Marol Lane, Mumbai
            </span>
          </div>
        </div>

        {/* Right: Progress, Weather, Sample note, Profile */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Collection Progress */}
          <div className="px-3 py-1.5 rounded-lg bg-alex-gold-soft text-alex-gold font-publicSans text-[11px] font-semibold tracking-[0.06em] uppercase">
            {collected} / {total} Shops Discovered
          </div>

          {/* Weather */}
          {weatherSummary && (
            <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-alex-surface-low text-alex-ink font-inter text-xs font-medium">
              <CloudRain className="w-3.5 h-3.5 text-[#094CB2] shrink-0" />
              <span>{weatherSummary} (sample data)</span>
            </div>
          )}

          {/* Unobtrusive sample data pill */}
          <span
            className="hidden xl:inline-block font-publicSans text-[10px] tracking-[0.12em] uppercase text-alex-muted px-2 py-1 rounded bg-alex-surface-low"
            title="Sample UI fixture — not real data"
          >
            Sample data
          </span>

          {/* Profile */}
          <div
            className="w-9 h-9 rounded-full bg-[#094CB2]/10 text-[#094CB2] flex items-center justify-center font-inter text-xs font-semibold shrink-0"
            title="Customer profile"
            aria-label="Customer profile"
          >
            <User className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* Compact mobile sub-bar for location & weather */}
      <div className="sm:hidden px-4 pb-2.5 flex items-center justify-between text-xs font-inter text-alex-muted">
        <span className="inline-flex items-center gap-1 font-medium text-alex-ink">
          <MapPin className="w-3 h-3 text-[#094CB2]" />
          Marol Lane, Mumbai
        </span>
        {weatherSummary && (
          <span className="inline-flex items-center gap-1">
            <CloudRain className="w-3 h-3 text-[#094CB2]" />
            {weatherSummary} (sample)
          </span>
        )}
      </div>
    </header>
  )
}
