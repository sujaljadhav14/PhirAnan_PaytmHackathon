'use client'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { Store, Megaphone, Sparkles, Lock } from 'lucide-react'
import { DataRibbon } from '@/src/components/Ribbon'
import { StatTile } from '@/src/components/StatTile'
import { FeedItemRow } from '@/src/components/FeedItem'
import { MerchantTabBar, MerchantSideRail } from '@/src/components/MerchantNav'
import { MerchantStart } from '@/src/components/MerchantStart'
import { Toast } from '@/src/components/Toast'
import { EmptyState, ErrorState, LoadingSkeleton } from '@/src/components/States'
import { api, ApiClientError, tokens, type DashboardResponse, type FeedItemDto } from '@/src/lib/api'
import type { FeedItem } from '@/src/lib/types'
import { useOnline } from '@/src/lib/useOnline'

const FEED_POLL_MS = 3000 // ARCHITECTURE.md §6: the UI polls the feed every 3 seconds
const FEED_MAX_ITEMS = 12
const QUICK_CHIPS = ['Fresh batch at 5 PM', 'Quiet now, come over', 'Special today: ']

function toFeedItem(d: FeedItemDto): FeedItem {
  return {
    visitId: d.visit_id,
    customerLabel: d.customer_label,
    at: d.at,
    source: d.source,
    visitNumber: d.visit_number,
    fromShop: d.from_shop,
    isSample: d.is_sample,
  }
}

type State = { kind: 'loading' } | { kind: 'no_token' } | { kind: 'invalid_token' } | { kind: 'error' } | { kind: 'ready' }

export default function MerchantDashboardPage() {
  const online = useOnline()
  const [state, setState] = useState<State>({ kind: 'loading' })
  const [dash, setDash] = useState<DashboardResponse | null>(null)
  const [feedItems, setFeedItems] = useState<FeedItem[]>([])
  const [newestId, setNewestId] = useState<number | null>(null)
  const [special, setSpecial] = useState('')
  const [savingSpecial, setSavingSpecial] = useState(false)
  const [toast, setToast] = useState<{ msg: string; variant: 'success' | 'error' } | null>(null)
  const sinceRef = useRef<string | null>(null)

  const load = useCallback(async () => {
    if (!tokens.merchant()) {
      setState({ kind: 'no_token' })
      return
    }
    try {
      const [d, f] = await Promise.all([api.dashboard(), api.feed()])
      setDash(d)
      setSpecial(d.special?.text ?? '')
      setFeedItems(f.items.slice(0, FEED_MAX_ITEMS).map(toFeedItem))
      sinceRef.current = f.items[0]?.at ?? f.server_time
      setState({ kind: 'ready' })
    } catch (e) {
      if (e instanceof ApiClientError && e.status === 401) setState({ kind: e.code === 'merchant_token_invalid' ? 'invalid_token' : 'no_token' })
      else setState({ kind: 'error' })
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  // Live feed: ask for stamps newer than the last one we have, every 3 seconds.
  useEffect(() => {
    if (state.kind !== 'ready') return
    let busy = false
    const t = setInterval(async () => {
      if (busy || document.hidden) return
      busy = true
      try {
        const f = await api.feed(sinceRef.current ?? undefined)
        if (f.items.length) {
          sinceRef.current = f.items[0].at
          setNewestId(f.items[0].visit_id)
          setFeedItems((prev) => {
            const seen = new Set(prev.map((p) => p.visitId))
            const fresh = f.items.filter((i) => !seen.has(i.visit_id)).map(toFeedItem)
            return [...fresh, ...prev].slice(0, FEED_MAX_ITEMS)
          })
          // Refresh the stat tiles when new stamps arrive.
          setDash(await api.dashboard())
        }
      } catch {
        // keep the last good feed; the next poll retries
      } finally {
        busy = false
      }
    }, FEED_POLL_MS)
    return () => clearInterval(t)
  }, [state.kind])

  // Date is set after mount so server and client HTML match.
  const [today, setToday] = useState('')
  useEffect(() => {
    setToday(new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Asia/Kolkata' }))
  }, [])

  const saveSpecial = async () => {
    if (!special.trim()) return
    setSavingSpecial(true)
    try {
      const r = await api.special(special.trim())
      setDash((d) => (d ? { ...d, special: r } : d))
      setToast({ msg: 'Saved for today', variant: 'success' })
    } catch (e) {
      setToast({ msg: e instanceof Error ? e.message : 'Could not save. Try again.', variant: 'error' })
    } finally {
      setSavingSpecial(false)
    }
  }

  if (state.kind === 'no_token') return <MerchantStart />
  if (state.kind === 'invalid_token') return <MerchantStart invalid />
  if (!online) {
    return (
      <div className="min-h-screen bg-paper flex items-center justify-center">
        <ErrorState title="You are offline" description="Check your connection and try again." onRetry={load} />
      </div>
    )
  }
  if (state.kind === 'error') {
    return (
      <div className="min-h-screen bg-paper flex items-center justify-center">
        <ErrorState title="Could not load your dashboard" description="Please try again in a moment." onRetry={load} />
      </div>
    )
  }

  return (
    <div className="flex min-h-screen bg-paper">
      <MerchantSideRail shopName={dash?.shop.name} />

      <div className="flex-1 flex flex-col min-w-0">
        <DataRibbon mode={dash?.data_mode} />

        <div className="grid grid-cols-1 lg:grid-cols-12 flex-1 max-w-[480px] mx-auto lg:max-w-none w-full pb-24 lg:pb-8">
          <main className="lg:col-span-7 flex flex-col px-4 pt-3 lg:px-8 lg:pt-6">
            {state.kind === 'loading' || !dash ? (
              <div className="pt-4">
                <LoadingSkeleton lines={6} />
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between mt-1 mb-5">
                  <div className="flex flex-col">
                    <h1 className="text-[26px] lg:text-[32px] leading-[32px] lg:leading-[38px] font-bold text-ink tracking-tight">{dash.shop.name}</h1>
                    <span className="text-sm font-medium text-muted mt-0.5">
                      {today}
                      {' · '}
                      <Link href="/merchant/settings" className="underline text-teal">
                        My shop
                      </Link>
                    </span>
                  </div>
                  <Link href="/merchant/qr" className="w-12 h-12 rounded-full bg-teal/10 flex items-center justify-center text-teal" aria-label="Show my QR">
                    <Store className="w-5 h-5" />
                  </Link>
                </div>

                <div className="grid grid-cols-3 gap-3 mb-6">
                  <StatTile value={dash.today.stamps} label="Stamps today" />
                  <StatTile value={dash.today.new_customers} label="New" />
                  <StatTile value={dash.today.repeat_customers} label="Repeat" />
                </div>

                <div className="flex flex-col mb-6">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="inline-block w-2 h-2 rounded-full bg-teal animate-pulse" />
                    <span className="text-xs font-bold tracking-[2px] uppercase text-teal">LIVE</span>
                  </div>
                  {feedItems.length === 0 ? (
                    <EmptyState
                      title="No stamps yet"
                      description="When a customer scans your Phir Aana QR, their stamp appears here within a few seconds."
                      action={
                        <Link href="/merchant/qr" className="text-teal font-bold underline min-h-[48px] inline-flex items-center">
                          Show my QR
                        </Link>
                      }
                    />
                  ) : (
                    <div className="flex flex-col gap-2">
                      {feedItems.map((item) => (
                        <FeedItemRow key={item.visitId} item={item} isFirst={item.visitId === newestId} />
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-card rounded-[18px] p-4 flex flex-col border-2 border-warmBorder mb-4" style={{ boxShadow: '4px 4px 0px rgba(16, 26, 43, 0.06)' }}>
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-base font-bold text-ink">Today at my shop</h2>
                    <Megaphone className="w-5 h-5 text-muted" />
                  </div>
                  <div className="relative mb-3">
                    <input
                      className="w-full bg-paper rounded-[12px] p-3 pr-12 text-sm text-ink placeholder:text-muted/70 focus:outline-none focus:bg-white transition-colors border-2 border-warmBorder"
                      placeholder="Share an update with regulars…"
                      value={special}
                      maxLength={140}
                      onChange={(e) => setSpecial(e.target.value.slice(0, 140))}
                    />
                    {special && <span className="absolute bottom-3 right-3 text-xs text-muted">{140 - special.length}</span>}
                  </div>
                  <div className="flex items-center gap-2 overflow-x-auto pb-0.5 mb-3">
                    {QUICK_CHIPS.map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => setSpecial(chip)}
                        className="bg-amber text-ink text-[13px] font-bold rounded-[12px] px-3.5 py-2 whitespace-nowrap active:translate-y-[1px] transition-transform border-2 border-warmBorder min-h-[40px]"
                        style={{ boxShadow: '2px 2px 0px rgba(16, 26, 43, 0.1)' }}
                      >
                        {chip.trim()}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={saveSpecial}
                    disabled={!special.trim() || savingSpecial || special.trim() === dash.special?.text}
                    className="h-12 bg-ink text-card font-bold text-sm rounded-btn disabled:opacity-40"
                  >
                    {savingSpecial ? 'Saving…' : special.trim() && special.trim() === dash.special?.text ? 'Saved for today' : 'Save for today'}
                  </button>
                </div>
              </>
            )}
          </main>

          {/* Desktop right column: the plan lives on its own screen (agent: Phase 5) */}
          <aside className="hidden lg:flex lg:col-span-5 flex-col border-l-2 border-warmBorder px-6 pt-6 gap-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber" />
              <h2 className="text-lg font-bold text-ink">Today&apos;s plan</h2>
            </div>
            <div className="bg-card border-2 border-warmBorder rounded-card p-4" style={{ boxShadow: '4px 4px 0px rgba(16, 26, 43, 0.06)' }}>
              <p className="text-ink text-sm font-medium">Who to bring back today, with a ready message and the reason for each.</p>
              <Link href="/merchant/plan" className="mt-3 h-12 bg-ink text-card font-bold text-sm rounded-btn flex items-center justify-center">
                Make today&apos;s plan
              </Link>
            </div>
            <p className="text-xs text-muted font-medium flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-teal shrink-0" />
              <span>You tap send. Nothing goes out by itself.</span>
            </p>
          </aside>
        </div>
      </div>

      <div className="lg:hidden">
        <MerchantTabBar />
      </div>

      {toast && <Toast message={toast.msg} variant={toast.variant} onClose={() => setToast(null)} />}
    </div>
  )
}
