'use client'
import React, { useState, useEffect } from 'react'
import { Sparkles, Lock } from 'lucide-react'
import { Ribbon } from '@/src/components/Ribbon'
import { MerchantTabBar, MerchantSideRail } from '@/src/components/MerchantNav'
import { TraceTimeline } from '@/src/components/TraceTimeline'
import { ProposalCard } from '@/src/components/ProposalCard'
import { EmptyState, ErrorState, LoadingSkeleton } from '@/src/components/States'
import { Toast } from '@/src/components/Toast'
import { getDashboardData, getPlanResult } from '@/src/lib/data'
import { buildWaUrl } from '@/src/lib/wa'
import type { TraceStep, Proposal } from '@/src/lib/types'

export default function MerchantPlanPage() {
  const { shop } = getDashboardData()
  const mockPlan = getPlanResult()

  const [status, setStatus] = useState<'idle' | 'running' | 'done' | 'empty' | 'error'>('done')
  const [visibleSteps, setVisibleSteps] = useState<TraceStep[]>(mockPlan.run.trace)
  const [proposals, setProposals] = useState<Proposal[]>(mockPlan.proposals)
  const [fallbackUsed, setFallbackUsed] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const [offline, setOffline] = useState(false)

  useEffect(() => {
    const onOff = () => setOffline(true)
    const onOn = () => setOffline(false)
    window.addEventListener('offline', onOff)
    window.addEventListener('online', onOn)
    return () => {
      window.removeEventListener('offline', onOff)
      window.removeEventListener('online', onOn)
    }
  }, [])

  const handleMakePlan = async () => {
    setStatus('running')
    setVisibleSteps([])
    setProposals([])

    for (let i = 0; i < mockPlan.run.trace.length; i++) {
      await new Promise((r) => setTimeout(r, 380))
      setVisibleSteps((prev) => [...prev, mockPlan.run.trace[i]])
    }

    await new Promise((r) => setTimeout(r, 250))
    setProposals(mockPlan.proposals)
    setFallbackUsed(mockPlan.run.fallbackUsed)
    setStatus('done')
  }

  const handleSend = (id: number) => {
    const p = proposals.find((item) => item.id === id)
    if (!p) return
    // Demo dummy number — never real personal data
    const url = buildWaUrl('919800000010', p.messageText)
    window.open(url, '_blank', 'noopener,noreferrer')
    setProposals((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: 'opened' } : item))
    )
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
      <MerchantSideRail>
        <div />
      </MerchantSideRail>

      <main className="flex-1 flex flex-col max-w-[480px] mx-auto lg:max-w-3xl pb-24 lg:pb-10">
        <Ribbon />

        <div className="flex flex-col px-4 pt-4 lg:px-8">
          {/* Top Bar */}
          <div className="flex items-center justify-between pb-3">
            <span className="text-teal text-xs font-bold tracking-[2px] uppercase">
              PHIR AANA
            </span>
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-container-high text-ink text-xs font-medium border border-warmBorder">
              <span>{shop.name}</span>
            </div>
          </div>

          {/* Page Title */}
          <h1 className="text-[28px] leading-[36px] font-bold text-ink tracking-tight mb-3">
            Today&apos;s plan
          </h1>

          {/* Primary CTA */}
          <button
            type="button"
            onClick={handleMakePlan}
            disabled={status === 'running'}
            className="w-full h-[52px] rounded-btn bg-ink text-card font-bold text-base flex items-center justify-center gap-2 active:translate-x-0.5 active:translate-y-0.5 transition-all cursor-pointer mb-4 disabled:opacity-60"
            style={{ boxShadow: '3px 3px 0px rgba(16, 26, 43, 0.15)' }}
          >
            <Sparkles className="w-5 h-5 text-amber" />
            <span>{status === 'running' ? 'Checking your shop…' : "Make today's plan"}</span>
          </button>

          {/* Fallback banner */}
          {fallbackUsed && (
            <div className="bg-amber/20 border-2 border-amber rounded-card p-3 mb-3 text-sm font-medium text-ink">
              The AI was unavailable, so simple rules made this plan.
            </div>
          )}

          {/* Error state */}
          {status === 'error' && (
            <ErrorState
              title="Could not make today's plan"
              description="Something went wrong while checking your shop."
              onRetry={handleMakePlan}
            />
          )}

          {/* Trace Timeline */}
          {(status === 'running' || status === 'done') && visibleSteps.length > 0 && (
            <TraceTimeline steps={visibleSteps} isLoading={status === 'running'} />
          )}

          {/* Loading proposals skeleton */}
          {status === 'running' && <LoadingSkeleton lines={4} />}

          {/* Empty state */}
          {(status === 'empty' || (status === 'done' && proposals.length === 0)) && (
            <EmptyState
              title="No one to message today. That's fine."
              description="All regulars were either messaged in the last 7 days or have not opted in to WhatsApp updates."
              action={
                <button
                  type="button"
                  onClick={handleMakePlan}
                  className="px-5 h-12 bg-card border-2 border-ink rounded-btn font-bold text-sm text-ink"
                >
                  Check again
                </button>
              }
            />
          )}

          {/* Proposal Cards */}
          {status === 'done' && proposals.length > 0 && (
            <div className="flex flex-col gap-4">
              {proposals.map((p) => (
                <ProposalCard
                  key={p.id}
                  proposal={p}
                  onSend={handleSend}
                  onSkip={handleSkip}
                />
              ))}
            </div>
          )}

          {/* Footer Confidence Line */}
          <div className="text-center mt-5 mb-2">
            <p className="text-[13px] text-muted font-medium flex items-center justify-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-teal shrink-0" />
              <span>You tap send. Nothing goes out by itself.</span>
            </p>
            <p className="text-[11px] text-muted mt-1 opacity-80">
              Concept screen with sample data
            </p>
          </div>
        </div>
      </main>

      <div className="lg:hidden">
        <MerchantTabBar />
      </div>

      {toast && <Toast message={toast} variant="success" onClose={() => setToast(null)} />}
    </div>
  )
}
