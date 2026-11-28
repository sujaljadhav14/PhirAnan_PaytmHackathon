'use client'
import React, { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { Store, Megaphone, Sparkles, Lock } from 'lucide-react'
import { Ribbon } from '@/src/components/Ribbon'
import { StatTile } from '@/src/components/StatTile'
import { FeedItemRow } from '@/src/components/FeedItem'
import { MerchantTabBar, MerchantSideRail } from '@/src/components/MerchantNav'
import { ProposalCard } from '@/src/components/ProposalCard'
import { Toast } from '@/src/components/Toast'
import { ErrorState } from '@/src/components/States'
import { getDashboardData, getPlanResult } from '@/src/lib/data'
import { buildWaUrl } from '@/src/lib/wa'
import type { FeedItem, Proposal } from '@/src/lib/types'

export default function MerchantDashboardPage() {
  const { shop, stats, feed, liveAdditions } = getDashboardData()
  const initialPlan = getPlanResult()

  const [feedItems, setFeedItems] = useState<FeedItem[]>(feed)
  const [special, setSpecial] = useState('')
  const [proposals, setProposals] = useState<Proposal[]>(initialPlan.proposals.slice(0, 2))
  const [toast, setToast] = useState<string | null>(null)
  const [offline, setOffline] = useState(false)
  const additionIdx = useRef(0)

  // Simulate live feed updates every 7 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      const next = liveAdditions[additionIdx.current % liveAdditions.length]
      additionIdx.current++
      const newItem: FeedItem = {
        ...next,
        visitId: Date.now(),
        at: new Date().toISOString(),
      }
      setFeedItems((prev) => [newItem, ...prev].slice(0, 10))
    }, 7000)

    const onOff = () => setOffline(true)
    const onOn = () => setOffline(false)
    window.addEventListener('offline', onOff)
    window.addEventListener('online', onOn)
    return () => {
      clearInterval(interval)
      window.removeEventListener('offline', onOff)
      window.removeEventListener('online', onOn)
    }
  }, [liveAdditions])

  // Date is set after mount so server and client HTML match.
  const [today, setToday] = useState('')
  useEffect(() => {
    setToday(
      new Date().toLocaleDateString('en-IN', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        timeZone: 'Asia/Kolkata',
      })
    )
  }, [])

  const QUICK_CHIPS = ['Fresh batch at 5 PM', 'Quiet now, come over', 'Special today:']

  const handleSend = (id: number) => {
    const p = proposals.find((item) => item.id === id)
    if (!p) return
    const url = buildWaUrl(null, p.messageText) // mock: no number; the API builds the real link in Phase 3
    window.open(url, '_blank', 'noopener,noreferrer')
    setToast(`Opened WhatsApp for ${p.customerLabel}`)
  }

  const handleSkip = (id: number) => {
    setProposals((prev) => prev.filter((item) => item.id !== id))
  }

  if (offline) {
    return (
      <div className="min-h-screen bg-paper flex items-center justify-center">
        <ErrorState
          title="You are offline"
          description="Check your connection and try again."
          onRetry={() => window.location.reload()}
        />
      </div>
    )
  }

  return (
    <div className="flex min-h-screen bg-paper">
      {/* Desktop Left Rail (Today, Plan, Customers, Scoreboard) */}
      <MerchantSideRail>
        <div />
      </MerchantSideRail>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <Ribbon />

        <div className="grid grid-cols-1 lg:grid-cols-12 flex-1 max-w-[480px] mx-auto lg:max-w-none w-full pb-24 lg:pb-8">
          {/* Centre Column: Stats + Live Feed + Today at my shop */}
          <main className="lg:col-span-7 xl:col-span-7 flex flex-col px-4 pt-3 lg:px-8 lg:pt-6">
            {/* Header */}
            <div className="flex items-center justify-between mt-1 mb-5">
              <div className="flex flex-col">
                <h1 className="text-[26px] lg:text-[32px] leading-[32px] lg:leading-[38px] font-bold text-ink tracking-tight">
                  {shop.name}
                </h1>
                <span className="text-sm font-medium text-muted mt-0.5">{today}</span>
              </div>
              <div className="w-10 h-10 rounded-full bg-teal/10 flex items-center justify-center text-teal">
                <Store className="w-5 h-5" />
              </div>
            </div>

            {/* Three Stat Tiles */}
            <div className="grid grid-cols-3 gap-3 mb-6">
              <StatTile value={stats.stamps} label="Stamps today" />
              <StatTile value={stats.newCustomers} label="New" />
              <StatTile value={stats.repeatCustomers} label="Repeat" />
            </div>

            {/* Live Feed */}
            <div className="flex flex-col mb-6">
              <div className="flex items-center gap-2 mb-2">
                <span className="inline-block w-2 h-2 rounded-full bg-teal animate-pulse" />
                <span className="text-xs font-bold tracking-[2px] uppercase text-teal">LIVE</span>
              </div>
              <div className="flex flex-col gap-2">
                {feedItems.map((item, i) => (
                  <FeedItemRow key={item.visitId} item={item} isFirst={i === 0} />
                ))}
              </div>
            </div>

            {/* Today at my shop */}
            <div
              className="bg-card rounded-[18px] p-4 flex flex-col border-2 border-warmBorder mb-4"
              style={{ boxShadow: '4px 4px 0px rgba(16, 26, 43, 0.06)' }}
            >
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-base font-bold text-ink">Today at my shop</h2>
                <Megaphone className="w-5 h-5 text-muted" />
              </div>
              <div className="relative mb-3">
                <input
                  className="w-full bg-paper rounded-[12px] p-3 text-sm text-ink placeholder:text-muted/70 focus:outline-none focus:bg-white transition-colors border-2 border-warmBorder"
                  placeholder="Share an update with regulars…"
                  value={special}
                  onChange={(e) => setSpecial(e.target.value.slice(0, 140))}
                />
                {special && (
                  <span className="absolute bottom-2 right-3 text-xs text-muted">
                    {140 - special.length}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
                {QUICK_CHIPS.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => setSpecial(chip)}
                    className="bg-amber text-ink text-[13px] font-bold rounded-[12px] px-3.5 py-2 whitespace-nowrap active:translate-y-[1px] transition-transform border-2 border-warmBorder min-h-[40px]"
                    style={{ boxShadow: '2px 2px 0px rgba(16, 26, 43, 0.1)' }}
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>

            <p className="text-center text-xs text-muted/80 font-medium lg:hidden">
              Concept screen with sample data
            </p>
          </main>

          {/* Right Column (Desktop >= 1024px): Today's Plan */}
          <aside className="hidden lg:flex lg:col-span-5 xl:col-span-5 flex-col border-l-2 border-warmBorder px-6 pt-6 gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber" />
                <h2 className="text-lg font-bold text-ink">Today&apos;s plan</h2>
              </div>
              <Link
                href="/merchant/plan"
                className="text-xs font-bold text-teal underline hover:text-ink"
              >
                Open full plan
              </Link>
            </div>

            <div className="flex flex-col gap-3">
              {proposals.map((p) => (
                <ProposalCard
                  key={p.id}
                  proposal={p}
                  onSend={handleSend}
                  onSkip={handleSkip}
                />
              ))}
            </div>

            <p className="text-xs text-muted font-medium flex items-center gap-1.5 mt-1">
              <Lock className="w-3.5 h-3.5 text-teal shrink-0" />
              <span>You tap send. Nothing goes out by itself.</span>
            </p>
            <p className="text-[11px] text-muted opacity-80">
              Concept screen with sample data
            </p>
          </aside>
        </div>
      </div>

      {/* Mobile Bottom Tab Bar */}
      <div className="lg:hidden">
        <MerchantTabBar />
      </div>

      {toast && <Toast message={toast} variant="success" onClose={() => setToast(null)} />}
    </div>
  )
}
