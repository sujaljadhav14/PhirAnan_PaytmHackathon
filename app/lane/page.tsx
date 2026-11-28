'use client'
import React from 'react'
import { useRouter } from 'next/navigation'
import { Ribbon } from '@/src/components/Ribbon'
import { QuestSheet } from '@/src/components/QuestSheet'
import dynamic from 'next/dynamic'
import { getPassport } from '@/src/lib/data'

// LaneMap uses browser APIs — load client-side only
const LaneMap = dynamic(() => import('@/src/components/LaneMap').then(m => m.LaneMap), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full bg-paper flex items-center justify-center">
      <div className="animate-pulse text-muted text-sm">Loading map…</div>
    </div>
  ),
})

export default function LanePage() {
  const router = useRouter()
  const passport = getPassport()

  return (
    <main className="h-screen bg-paper flex flex-col max-w-[480px] mx-auto overflow-hidden relative">
      <Ribbon />

      {/* Map section — top ~58% */}
      <section className="relative flex-1 overflow-hidden" style={{ minHeight: 0 }}>
        <LaneMap
          pins={passport.shops}
          center={passport.lane.center}
          onPinClick={(code) => router.push(`/shop/${code}`)}
        />

        {/* Top overlay chips */}
        <div className="absolute top-12 inset-x-4 flex justify-between items-start z-20">
          {/* Lane chip */}
          <div className="bg-ink rounded-xl px-3 py-2 shadow-md flex flex-col justify-center">
            <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-amber leading-tight">
              {passport.lane.name.toUpperCase()}
            </span>
            <span className="text-[13px] font-bold text-card tracking-tight mt-0.5 leading-tight">
              {passport.collected} of {passport.total} shops collected
            </span>
          </div>
          {/* Weather chip */}
          {passport.weather && (
            <div
              className="bg-card border-2 border-warmBorder rounded-xl px-3 py-2 flex items-center space-x-1.5"
              style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}
            >
              <svg className="w-4 h-4 text-teal" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} viewBox="0 0 24 24">
                <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" />
              </svg>
              <span className="text-[13px] font-bold text-ink">{passport.weather.summary}</span>
            </div>
          )}
        </div>
      </section>

      {/* Bottom sheet */}
      <QuestSheet
        quest={passport.quest}
        shops={passport.shops}
        onSelectShop={(code) => router.push(`/shop/${code}`)}
      />
    </main>
  )
}
