'use client'
import React from 'react'
import { MapPin, Compass, Coffee, Croissant, Citrus, Store } from 'lucide-react'
import type { Category } from '@/src/lib/types'

interface ShopVisualMapProps {
  shopName: string
  category: Category
  categoryLabel: string
  laneName: string
  distanceM: number
  collected: boolean
}

function CategoryGlyph({ category, className }: { category: Category; className?: string }) {
  switch (category) {
    case 'tea':
    case 'cafe':
      return <Coffee className={className} strokeWidth={1.8} />
    case 'bakery':
      return <Croissant className={className} strokeWidth={1.8} />
    case 'juice':
      return <Citrus className={className} strokeWidth={1.8} />
    default:
      return <Store className={className} strokeWidth={1.8} />
  }
}

export function ShopVisualMap({
  shopName,
  category,
  categoryLabel,
  laneName,
  distanceM,
  collected,
}: ShopVisualMapProps) {
  return (
    <div className="relative w-full h-full min-h-[260px] lg:min-h-[540px] bg-[#EFEAE0] overflow-hidden rounded-none lg:rounded-2xl">
      {/* Warm Editorial Neighbourhood Map Canvas */}
      <svg
        className="absolute inset-0 w-full h-full object-cover"
        viewBox="0 0 720 620"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <rect width="720" height="620" fill="#EFEAE0" />

        {/* Tonal city blocks */}
        <rect x="36" y="34" width="180" height="128" rx="18" fill="#E6DFD0" />
        <rect x="248" y="34" width="210" height="114" rx="18" fill="#FCFAF5" />
        <rect x="490" y="34" width="194" height="142" rx="18" fill="#E6DFD0" />

        <rect x="36" y="196" width="160" height="176" rx="18" fill="#FCFAF5" />
        <rect x="228" y="182" width="240" height="168" rx="18" fill="#E6DFD0" />
        <rect x="500" y="208" width="184" height="160" rx="18" fill="#D8E5DC" />

        <rect x="36" y="406" width="216" height="170" rx="18" fill="#E6DFD0" />
        <rect x="284" y="384" width="220" height="192" rx="18" fill="#FCFAF5" />
        <rect x="536" y="398" width="148" height="178" rx="18" fill="#E6DFD0" />

        {/* Walking path from customer to selected merchant */}
        <path
          d="M 210 430 C 260 390, 310 340, 360 278"
          stroke="#094CB2"
          strokeOpacity="0.4"
          strokeWidth="3"
          strokeDasharray="7 7"
          strokeLinecap="round"
        />
      </svg>

      {/* Subtle top & bottom gradient fade for legibility */}
      <div
        className="absolute top-0 inset-x-0 h-20 pointer-events-none"
        style={{ background: 'linear-gradient(to bottom, rgba(247,244,236,0.75), transparent)' }}
      />
      <div
        className="absolute bottom-0 inset-x-0 h-24 pointer-events-none"
        style={{ background: 'linear-gradient(to top, rgba(247,244,236,0.85), transparent)' }}
      />

      {/* Top Floating Context Pills */}
      <div className="absolute top-4 left-4 right-4 z-10 flex flex-wrap items-center justify-between gap-2">
        <div
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#FCFAF5]/85 backdrop-blur-[20px] text-xs font-inter font-medium text-[#101A2B]"
          style={{ boxShadow: '0 8px 24px rgba(16, 26, 43, 0.08)' }}
        >
          <Compass className="w-3.5 h-3.5 text-[#094CB2]" />
          <span>Part of your {laneName} quest</span>
        </div>

        <div
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FCFAF5]/85 backdrop-blur-[20px] text-xs font-inter font-semibold text-[#101A2B]"
          style={{ boxShadow: '0 8px 24px rgba(16, 26, 43, 0.08)' }}
        >
          <MapPin className="w-3.5 h-3.5 text-[#136B5E]" />
          <span>{distanceM} m away</span>
        </div>
      </div>

      {/* Selected Merchant Marker */}
      <div className="absolute top-[43%] left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 flex flex-col items-center">
        <div className="relative flex items-center justify-center">
          <span className="absolute w-20 h-20 rounded-full bg-[#F2A33A]/20 animate-pulse motion-reduce:animate-none" />
          <div
            className={`relative w-14 h-14 rounded-full flex items-center justify-center border-[3px] border-[#FCFAF5] ${
              collected ? 'bg-[#F2A33A] text-[#101A2B]' : 'bg-[#FCFAF5] text-[#6D5E00]'
            }`}
            style={{ boxShadow: '0 10px 28px rgba(16, 26, 43, 0.18)' }}
          >
            <CategoryGlyph category={category} className="w-6 h-6" />
          </div>
        </div>
        <div
          className="mt-2 px-3.5 py-1.5 rounded-xl bg-[#FCFAF5]/95 backdrop-blur-[20px] text-center"
          style={{ boxShadow: '0 6px 18px rgba(16, 26, 43, 0.12)' }}
        >
          <p className="font-inter text-xs font-semibold text-[#101A2B] whitespace-nowrap">
            {shopName}
          </p>
          <p className="font-publicSans text-[10px] tracking-[0.1em] uppercase text-[#4B5566]">
            {categoryLabel}
          </p>
        </div>
      </div>

      {/* Customer Location Indicator */}
      <div
        className="absolute bottom-[24%] left-[28%] -translate-x-1/2 translate-y-1/2 z-10 flex items-center gap-2"
        aria-label="Your location"
      >
        <div className="relative flex items-center justify-center w-9 h-9">
          <span className="absolute w-8 h-8 rounded-full bg-[#094CB2]/20 animate-ping motion-reduce:animate-none" />
          <span className="relative w-3.5 h-3.5 rounded-full bg-[#094CB2] border-2 border-white" />
        </div>
        <span className="px-2 py-0.5 rounded-md bg-[#FCFAF5]/90 font-inter text-[11px] font-medium text-[#101A2B]">
          You
        </span>
      </div>

      {/* Bottom Attribution & Neighbourhood Tag */}
      <div className="hidden lg:flex absolute bottom-4 left-4 right-4 z-10 items-center justify-between text-[11px] font-inter text-[#4B5566]">
        <span className="px-3 py-1.5 rounded-lg bg-[#FCFAF5]/85 backdrop-blur-[20px]">
          {laneName}, Mumbai · Illustrated neighbourhood preview
        </span>
      </div>
    </div>
  )
}
