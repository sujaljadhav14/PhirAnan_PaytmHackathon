'use client'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { Printer, Coffee, UserPlus } from 'lucide-react'
import { DataRibbon } from '@/src/components/Ribbon'
import { PhirAanaLogo } from '@/src/components/PhirAanaLogo'
import { JoinQr } from '@/src/components/JoinQr'
import { MerchantStart } from '@/src/components/MerchantStart'
import { ErrorState, LoadingSkeleton } from '@/src/components/States'
import { api, ApiClientError, tokens, type DashboardResponse, type FeedItemDto } from '@/src/lib/api'
import { ordinal } from '@/src/lib/format'

const FEED_POLL_MS = 3000
const PROJECTOR_ROWS = 4

function ago(iso: string, now: number): string {
  const s = Math.max(0, Math.floor((now - new Date(iso).getTime()) / 1000))
  if (s < 60) return 'just now'
  if (s < 3600) return `${Math.floor(s / 60)}m ago`
  return `${Math.floor(s / 3600)}h ago`
}

type State = 'loading' | 'no_token' | 'invalid_token' | 'error' | 'ready'

// M9 poster (phone, print) and W2 projector "live join" view (1024 px and wider).
export default function MerchantQrPage() {
  const [state, setState] = useState<State>('loading')
  const [dash, setDash] = useState<DashboardResponse | null>(null)
  const [items, setItems] = useState<FeedItemDto[]>([])
  const [now, setNow] = useState<number | null>(null)
  const sinceRef = useRef<string | null>(null)

  const load = useCallback(async () => {
    if (!tokens.merchant()) return setState('no_token')
    try {
      const [d, f] = await Promise.all([api.dashboard(), api.feed()])
      setDash(d)
      setItems(f.items.slice(0, PROJECTOR_ROWS))
      sinceRef.current = f.items[0]?.at ?? f.server_time
      setNow(Date.now())
      setState('ready')
    } catch (e) {
      if (e instanceof ApiClientError && e.status === 401) setState(e.code === 'merchant_token_invalid' ? 'invalid_token' : 'no_token')
      else setState('error')
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  useEffect(() => {
    if (state !== 'ready') return
    let busy = false
    const t = setInterval(async () => {
      setNow(Date.now())
      if (busy || document.hidden) return
      busy = true
      try {
        const f = await api.feed(sinceRef.current ?? undefined)
        if (f.items.length) {
          sinceRef.current = f.items[0].at
          setItems((prev) => {
            const seen = new Set(prev.map((p) => p.visit_id))
            return [...f.items.filter((i) => !seen.has(i.visit_id)), ...prev].slice(0, PROJECTOR_ROWS)
          })
          setDash(await api.dashboard())
        }
      } catch {
        // next poll retries
      } finally {
        busy = false
      }
    }, FEED_POLL_MS)
    return () => clearInterval(t)
  }, [state])

  if (state === 'no_token') return <MerchantStart />
  if (state === 'invalid_token') return <MerchantStart invalid />
  if (state === 'error') {
    return (
      <div className="min-h-screen bg-paper flex items-center justify-center">
        <ErrorState title="Could not load your QR" description="Please try again in a moment." onRetry={load} />
      </div>
    )
  }
  if (state === 'loading' || !dash) {
    return (
      <div className="min-h-screen bg-paper pt-8 max-w-[480px] mx-auto">
        <LoadingSkeleton lines={6} />
      </div>
    )
  }

  const shop = dash.shop
  const joinUrl = shop.join_url ?? ''

  return (
    <div className="min-h-screen bg-paper lg:bg-primary-container flex flex-col">
      <div className="print:hidden">
        <DataRibbon mode={dash.data_mode} />
      </div>

      {/* Phone / print: A5 poster */}
      <main className="lg:hidden flex-1 flex flex-col items-center justify-center px-6 py-8 max-w-[480px] mx-auto w-full">
        <div className="w-full bg-card border-2 border-warmBorder rounded-[24px] p-8 flex flex-col items-center text-center" style={{ boxShadow: '6px 6px 0px rgba(16, 26, 43, 0.14)' }}>
          <div className="mb-4">
            <PhirAanaLogo size="sm" />
          </div>
          <div className="p-3 bg-card border-2 border-ink rounded-xl mb-5">
            <JoinQr url={joinUrl} size={208} label={`Join QR for ${shop.name}`} />
          </div>
          <h1 className="text-ink font-bold text-2xl mb-1">{shop.name}</h1>
          <p className="text-ink font-bold text-base mb-2">Scan after you pay to collect a stamp</p>
          <p className="text-muted text-sm">
            Your {ordinal(shop.reward_after)} stamp: {shop.reward_text}
          </p>
          <p className="text-muted text-xs mt-3 font-mono break-all">{joinUrl}</p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="print:hidden mt-5 w-full h-14 bg-ink text-card font-bold text-base rounded-btn flex items-center justify-center gap-2 cursor-pointer"
          style={{ boxShadow: '3px 3px 0px rgba(16, 26, 43, 0.15)' }}
        >
          <Printer className="w-5 h-5" />
          <span>Print poster</span>
        </button>
        <Link href="/merchant" className="print:hidden mt-3 text-muted text-sm underline min-h-[48px] flex items-center">
          Back to my dashboard
        </Link>
      </main>

      {/* Desktop projector view (Stitch screen 11) */}
      <main className="hidden lg:flex flex-1 flex-col justify-between p-10 xl:p-12 text-card">
        <div className="grid grid-cols-12 gap-10 items-center flex-1 my-auto">
          <div className="col-span-6 flex justify-center items-center">
            <div className="w-full max-w-md bg-card text-ink rounded-[24px] p-9 flex flex-col items-center text-center" style={{ boxShadow: '6px 6px 0px rgba(0, 0, 0, 0.35)' }}>
              <div className="p-4 bg-card border-2 border-ink rounded-xl flex items-center justify-center">
                <JoinQr url={joinUrl} size={256} label={`Join QR for ${shop.name}`} />
              </div>
              <h3 className="text-[20px] leading-[28px] font-bold text-ink mt-6">Scan after you pay to collect a stamp</h3>
              <p className="text-[24px] leading-[32px] font-bold text-ink mt-2">{shop.name}</p>
              <div className="flex items-center gap-2 mt-5 py-1.5 px-4 rounded-full bg-surface-container">
                <span className="w-2 h-2 rounded-full bg-amber" />
                <span className="text-xs text-muted font-medium">{shop.reward_text}</span>
              </div>
            </div>
          </div>

          <div className="col-span-6 flex flex-col justify-center px-6">
            <div className="flex items-baseline mb-4">
              <span className="text-[96px] leading-none font-bold text-amber tracking-tight">{dash.today.stamps}</span>
              <span className="text-[24px] text-card font-bold ml-4">{dash.today.stamps === 1 ? 'stamp today' : 'stamps today'}</span>
            </div>

            <div className="flex flex-col mt-6 gap-4">
              {items.length === 0 && <p className="text-card/70 text-lg">Waiting for the first scan…</p>}
              {items.map((it, i) =>
                i === 0 ? (
                  <div key={it.visit_id} className="flex items-center justify-between p-5 rounded-2xl bg-card text-ink animate-fade-in" style={{ boxShadow: '4px 4px 0px #F2A33A' }}>
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-amber text-ink flex items-center justify-center">
                        <Coffee className="w-6 h-6" />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[20px] font-bold text-ink">
                          {it.customer_label} {it.visit_number === 1 ? 'just joined' : `· visit ${it.visit_number}`}
                        </span>
                        <span className="text-sm text-muted">
                          Stamp claimed{it.from_shop ? ` · via ${it.from_shop}` : ''}
                          {it.is_sample ? ' · sample' : ''}
                        </span>
                      </div>
                    </div>
                    <span className="px-3.5 py-1.5 rounded-lg bg-amber text-ink text-xs font-bold uppercase tracking-wider">
                      {now ? ago(it.at, now) : ''}
                    </span>
                  </div>
                ) : (
                  <div key={it.visit_id} className="flex items-center justify-between p-5 rounded-2xl bg-card/10 text-card border border-card/20">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-card/15 text-card flex items-center justify-center">
                        <UserPlus className="w-6 h-6" />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[18px] font-bold text-card">
                          {it.customer_label} {it.visit_number === 1 ? 'joined' : `· visit ${it.visit_number}`}
                        </span>
                        <span className="text-sm text-card/70">Stamp claimed{it.is_sample ? ' · sample' : ''}</span>
                      </div>
                    </div>
                    <span className="text-xs text-card/70 font-semibold">{now ? ago(it.at, now) : ''}</span>
                  </div>
                )
              )}
            </div>
          </div>
        </div>
        <footer className="pt-4">
          <span className="text-xs text-card/60 font-mono">{joinUrl}</span>
        </footer>
      </main>
    </div>
  )
}
