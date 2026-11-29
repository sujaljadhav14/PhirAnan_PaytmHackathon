'use client'
import React, { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { DataRibbon } from '@/src/components/Ribbon'
import { ShopAvatar } from '@/src/components/ShopAvatar'
import { Pill } from '@/src/components/Chip'
import { StampCard } from '@/src/components/StampCard'
import { EmptyState, ErrorState, LoadingSkeleton } from '@/src/components/States'
import { Toast } from '@/src/components/Toast'
import { api, ApiClientError, isAuthError, type ShopCardResponse } from '@/src/lib/api'
import { useOnline } from '@/src/lib/useOnline'

type State = { kind: 'loading' } | { kind: 'not_found' } | { kind: 'no_passport' } | { kind: 'error' } | { kind: 'ready'; card: ShopCardResponse }

/** Metres between two points (for "120 m away"); only used if location permission was already given. */
function metres(a: { lat: number; lon: number }, b: { lat: number; lon: number }): number {
  const r = (d: number) => (d * Math.PI) / 180
  const h =
    Math.sin(r(b.lat - a.lat) / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(r(b.lon - a.lon) / 2) ** 2
  return Math.round(2 * 6_371_000 * Math.asin(Math.sqrt(h)))
}

export default function ShopCardPage() {
  const params = useParams()
  const code = params.code as string
  const online = useOnline()
  const [state, setState] = useState<State>({ kind: 'loading' })
  const [distance, setDistance] = useState<number | null>(null)
  const [toast, setToast] = useState<string | null>(null)
  const [stopping, setStopping] = useState(false)

  const load = useCallback(async () => {
    setState({ kind: 'loading' })
    try {
      setState({ kind: 'ready', card: await api.shopCard(code) })
    } catch (e) {
      if (isAuthError(e)) setState({ kind: 'no_passport' })
      else if (e instanceof ApiClientError && e.code === 'shop_not_found') setState({ kind: 'not_found' })
      else setState({ kind: 'error' })
    }
  }, [code])

  useEffect(() => {
    load()
  }, [load])

  // Distance only if the browser already has location permission: never prompt here, never block.
  const card = state.kind === 'ready' ? state.card : null
  useEffect(() => {
    if (!card || !navigator.permissions || !navigator.geolocation) return
    navigator.permissions
      .query({ name: 'geolocation' as PermissionName })
      .then((p) => {
        if (p.state !== 'granted') return
        navigator.geolocation.getCurrentPosition(
          (pos) => setDistance(metres({ lat: pos.coords.latitude, lon: pos.coords.longitude }, card.shop)),
          () => {},
          { maximumAge: 300_000, timeout: 5_000 }
        )
      })
      .catch(() => {})
  }, [card])

  const stopMessages = async () => {
    if (!card) return
    setStopping(true)
    try {
      await api.revokeConsent(card.shop.code)
      setState({ kind: 'ready', card: { ...card, can_stop_messages: false } })
      setToast(`You will not get WhatsApp offers from ${card.shop.name} any more.`)
    } catch (e) {
      setToast(e instanceof Error ? e.message : 'Could not stop messages. Try again.')
    } finally {
      setStopping(false)
    }
  }

  if (!online) {
    return (
      <Shell>
        <ErrorState title="You are offline" description="Reconnect and try again." onRetry={load} />
      </Shell>
    )
  }
  if (state.kind === 'loading') {
    return (
      <Shell>
        <div className="w-full pt-6">
          <LoadingSkeleton lines={5} />
        </div>
      </Shell>
    )
  }
  if (state.kind === 'not_found' || state.kind === 'no_passport') {
    return (
      <Shell>
        <EmptyState
          title={state.kind === 'not_found' ? 'Shop not found' : 'Collect a stamp first'}
          description={
            state.kind === 'not_found'
              ? 'This shop is not on your lane. Open your lane map to see the shops you have collected.'
              : 'Scan a shop’s Phir Aana QR after you pay. Your shops appear on your lane map.'
          }
          action={
            <Link href="/lane" className="text-teal font-bold underline min-h-[48px] inline-flex items-center">
              Open my lane
            </Link>
          }
        />
      </Shell>
    )
  }
  if (state.kind === 'error' || !card) {
    return (
      <Shell>
        <ErrorState title="Could not load this shop" description="Please try again in a moment." onRetry={load} />
      </Shell>
    )
  }

  return (
    <main className="min-h-screen bg-paper flex flex-col max-w-[480px] mx-auto">
      <DataRibbon mode={card.data_mode} />

      {/* Mini map header — illustrated block */}
      <div className="relative w-full h-32 bg-paper overflow-hidden" aria-hidden="true">
        <div style={{ perspective: '500px', width: '100%', height: '100%', position: 'absolute', inset: 0 }}>
          <div style={{ width: '450px', height: '300px', position: 'absolute', top: '-80px', left: '-50px', transform: 'rotateX(50deg) rotateZ(-10deg)', transformOrigin: 'center center' }}>
            <div className="absolute top-2 left-6 w-28 h-20 rounded-xl bg-mapBlock" style={{ boxShadow: '5px 7px 0px #D2C7AE' }} />
            <div className="absolute top-2 left-40 w-36 h-20 rounded-xl bg-mapBlock" style={{ boxShadow: '5px 7px 0px #D2C7AE' }} />
            <div className="absolute top-28 left-4 w-32 h-28 rounded-xl bg-mapBlock" style={{ boxShadow: '5px 7px 0px #D2C7AE' }} />
            <div className="absolute top-28 left-40 w-40 h-28 rounded-xl bg-mapPark" style={{ boxShadow: '5px 7px 0px #D2C7AE' }} />
            <div style={{ position: 'absolute', top: '100px', left: '90px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '9999px', background: '#F2A33A', border: '3px solid #FCFAF5', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 10px rgba(16,26,43,0.18)' }}>
                <span style={{ color: '#101A2B', fontWeight: 700, fontSize: '16px' }}>{card.shop.name[0]}</span>
              </div>
            </div>
          </div>
        </div>
        {/* Soft map fades (the only gradients allowed by the spec) */}
        <div className="absolute top-0 inset-x-0 h-10 pointer-events-none z-10" style={{ background: 'linear-gradient(to bottom, #F7F4EC, transparent)' }} />
        <div className="absolute bottom-0 inset-x-0 h-10 pointer-events-none z-10" style={{ background: 'linear-gradient(to top, #F7F4EC, transparent)' }} />
      </div>

      <div className="flex flex-col px-6 pb-6 gap-4">
        <div className="flex items-center gap-3.5 mt-2">
          <ShopAvatar name={card.shop.name} />
          <div>
            <h1 className="text-ink font-bold text-[22px] leading-tight tracking-tight">{card.shop.name}</h1>
            <p className="text-muted text-sm">
              {card.shop.lane.name}
              {distance !== null ? ` · ${distance} m away` : ''}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Pill label={`${card.visits} visit${card.visits !== 1 ? 's' : ''}`} variant="amber" />
          {card.last_visit_days !== null && (
            <Pill
              label={
                card.last_visit_days === 0
                  ? 'Last visit today'
                  : `Last visit ${card.last_visit_days} day${card.last_visit_days !== 1 ? 's' : ''} ago`
              }
              variant="muted"
            />
          )}
        </div>

        <StampCard progress={card.reward.progress} target={card.reward.target} rewardText={card.reward.text} />

        {card.latest_message && (
          <div className="bg-card border-2 border-warmBorder rounded-card p-4" style={{ boxShadow: '4px 4px 0px rgba(16, 26, 43, 0.06)' }}>
            <span className="text-teal text-xs font-bold uppercase tracking-[2px] block mb-2">LATEST FROM THE SHOP</span>
            <p className="text-ink text-sm font-medium leading-snug mb-1">{card.latest_message.text}</p>
            <p className="text-muted text-xs">In English: {card.latest_message.english_gloss}</p>
          </div>
        )}

        <div className="flex flex-col gap-3 mt-2">
          <a
            href={card.whatsapp_url}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full h-14 bg-ink text-card font-bold text-base rounded-btn flex items-center justify-center gap-2"
            style={{ boxShadow: '3px 3px 0px rgba(16, 26, 43, 0.15)' }}
          >
            Message the shop on WhatsApp
          </a>
          <a
            href={card.directions_url}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full h-14 bg-card text-ink font-bold text-base rounded-btn border-2 border-ink flex items-center justify-center gap-2"
          >
            Get directions
          </a>
          {card.can_stop_messages && (
            <button onClick={stopMessages} disabled={stopping} className="text-muted text-sm underline text-center py-3 min-h-[48px]">
              {stopping ? 'Stopping…' : 'Stop messages from this shop'}
            </button>
          )}
          <Link href="/lane" className="text-teal text-sm font-bold underline text-center min-h-[48px] flex items-center justify-center">
            Back to my lane
          </Link>
        </div>
      </div>
      {toast && <Toast message={toast} onClose={() => setToast(null)} />}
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
