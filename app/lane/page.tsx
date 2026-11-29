'use client'
import React, { useCallback, useEffect, useState } from 'react'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { CloudRain } from 'lucide-react'
import { DataRibbon } from '@/src/components/Ribbon'
import { QuestSheet } from '@/src/components/QuestSheet'
import { EmptyState, ErrorState, LoadingSkeleton } from '@/src/components/States'
import { api, isAuthError, type PassportResponse } from '@/src/lib/api'
import type { LanePin } from '@/src/lib/types'
import { useOnline } from '@/src/lib/useOnline'

// MapLibre touches window, so the map only renders in the browser.
const LaneMap = dynamic(() => import('@/src/components/LaneMap').then((m) => m.LaneMap), {
  ssr: false,
  loading: () => <div className="w-full h-full bg-mapBlock/40 animate-pulse" aria-label="Loading lane map" />,
})

type State = { kind: 'loading' } | { kind: 'no_passport' } | { kind: 'error' } | { kind: 'ready'; data: PassportResponse }

export default function LanePage() {
  const router = useRouter()
  const online = useOnline()
  const [state, setState] = useState<State>({ kind: 'loading' })

  const load = useCallback(async () => {
    setState({ kind: 'loading' })
    try {
      setState({ kind: 'ready', data: await api.passport() })
    } catch (e) {
      setState(isAuthError(e) ? { kind: 'no_passport' } : { kind: 'error' })
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  if (!online) {
    return (
      <Shell>
        <ErrorState title="You are offline" description="Your lane map needs the internet. Reconnect and try again." onRetry={load} />
      </Shell>
    )
  }
  if (state.kind === 'loading') {
    return (
      <Shell>
        <div className="w-full pt-6">
          <LoadingSkeleton lines={6} />
        </div>
      </Shell>
    )
  }
  if (state.kind === 'no_passport') {
    return (
      <Shell>
        <EmptyState
          title="Your lane passport starts with a stamp"
          description="After you pay at a shop, scan its Phir Aana QR. Your stamps and the shops on your lane appear here."
          action={
            <Link href="/" className="text-teal font-bold underline min-h-[48px] inline-flex items-center">
              Back to start
            </Link>
          }
        />
      </Shell>
    )
  }
  if (state.kind === 'error') {
    return (
      <Shell>
        <ErrorState title="Could not load your lane" description="Please try again in a moment." onRetry={load} />
      </Shell>
    )
  }

  const p = state.data
  // Uncollected shops come from the API with coordinates only (no name, no code).
  const pins: LanePin[] = p.shops.map((s) =>
    s.collected
      ? { collected: true, code: s.code, name: s.name, lat: s.lat, lon: s.lon, visits: s.visits }
      : { collected: false, lat: s.lat, lon: s.lon }
  )
  const quest = p.quest
    ? { title: p.quest.title, progress: p.quest.progress, target: p.quest.target, reason: p.quest.reason, bonusText: p.quest.bonus_text ?? undefined }
    : null
  const openShop = (code: string) => router.push(`/shop/${code}`)

  return (
    <main className="min-h-screen bg-paper max-w-[480px] mx-auto flex flex-col">
      <DataRibbon mode={p.data_mode} />

      <section className="relative w-full h-[58vh] min-h-[320px]" aria-label={`${p.lane.name} map`}>
        <LaneMap pins={pins} center={p.lane.center} onPinClick={openShop} />
        <div className="absolute top-3 inset-x-3 z-20 flex items-start justify-between gap-2 pointer-events-none">
          <span className="bg-ink text-card text-xs font-bold uppercase tracking-[2px] rounded-chip px-3 py-2">
            {p.lane.name} · {p.collected} of {p.total} shops collected
          </span>
          {p.weather && (
            <span className="bg-card text-ink border-2 border-warmBorder text-xs font-bold rounded-chip px-3 py-2 inline-flex items-center gap-1.5 shrink-0">
              <CloudRain className="w-4 h-4 text-teal" aria-hidden="true" />
              {p.weather.summary}
            </span>
          )}
        </div>
      </section>

      <div className="-mt-7 relative z-30 flex-1 flex flex-col">
        <QuestSheet quest={quest} shops={pins} onSelectShop={openShop} />
        {p.weather && (
          <p className="bg-card text-muted text-[11px] text-center pb-4 -mt-1">
            Weather data:{' '}
            <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer" className="underline">
              Open-Meteo
            </a>
          </p>
        )}
      </div>
    </main>
  )
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-screen bg-paper max-w-[480px] mx-auto flex flex-col">
      <div className="flex-1 flex items-center justify-center">{children}</div>
    </main>
  )
}
