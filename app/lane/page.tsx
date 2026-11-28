'use client'
import React from 'react'
import dynamic from 'next/dynamic'
import { useRouter } from 'next/navigation'
import { CloudRain } from 'lucide-react'
import { Ribbon } from '@/src/components/Ribbon'
import { QuestSheet } from '@/src/components/QuestSheet'
import { ErrorState } from '@/src/components/States'
import { getPassport } from '@/src/lib/data'
import { useOnline } from '@/src/lib/useOnline'

// MapLibre touches window, so the map only renders in the browser.
const LaneMap = dynamic(() => import('@/src/components/LaneMap').then((m) => m.LaneMap), {
  ssr: false,
  loading: () => <div className="w-full h-full bg-mapBlock/40 animate-pulse" aria-label="Loading lane map" />,
})

export default function LanePage() {
  const router = useRouter()
  const online = useOnline()
  // Phase 1: mock data via data.ts. Uncollected shops carry coordinates only.
  const passport = getPassport()

  if (!online) {
    return (
      <main className="min-h-screen bg-paper max-w-[480px] mx-auto flex flex-col">
        <Ribbon />
        <div className="flex-1 flex items-center justify-center">
          <ErrorState
            title="You are offline"
            description="Your lane map needs the internet. Reconnect and try again."
            onRetry={() => window.location.reload()}
          />
        </div>
      </main>
    )
  }

  const openShop = (code: string) => router.push(`/shop/${code}`)

  return (
    <main className="min-h-screen bg-paper max-w-[480px] mx-auto flex flex-col">
      <Ribbon />

      {/* Map: top ~58% of the screen, tilted */}
      <section className="relative w-full h-[58vh] min-h-[320px]" aria-label={`${passport.lane.name} map`}>
        <LaneMap pins={passport.shops} center={passport.lane.center} onPinClick={openShop} />

        {/* Overlay chips */}
        <div className="absolute top-3 inset-x-3 z-20 flex items-start justify-between gap-2 pointer-events-none">
          <span className="bg-ink text-card text-xs font-bold uppercase tracking-[2px] rounded-chip px-3 py-2">
            {passport.lane.name} · {passport.collected} of {passport.total} shops collected
          </span>
          {passport.weather && (
            <span className="bg-card text-ink border-2 border-warmBorder text-xs font-bold rounded-chip px-3 py-2 inline-flex items-center gap-1.5 shrink-0">
              <CloudRain className="w-4 h-4 text-teal" aria-hidden="true" />
              {passport.weather.summary}
            </span>
          )}
        </div>
      </section>

      {/* Quest bottom sheet */}
      <div className="-mt-7 relative z-30 flex-1 flex flex-col">
        <QuestSheet quest={passport.quest} shops={passport.shops} onSelectShop={openShop} />
      </div>
    </main>
  )
}
