'use client'
import React, { useCallback, useEffect, useState } from 'react'
import { Sparkles, Lock } from 'lucide-react'
import { DataRibbon } from '@/src/components/Ribbon'
import { PhirAanaLogo } from '@/src/components/PhirAanaLogo'
import { MerchantTabBar, MerchantSideRail } from '@/src/components/MerchantNav'
import { MerchantStart } from '@/src/components/MerchantStart'
import { TraceTimeline } from '@/src/components/TraceTimeline'
import { ProposalCard } from '@/src/components/ProposalCard'
import { EmptyState, ErrorState, LoadingSkeleton } from '@/src/components/States'
import { Toast } from '@/src/components/Toast'
import { api, ApiClientError, tokens, type AgentProposal, type AgentRunResponse, type DataMode } from '@/src/lib/api'
import type { Proposal, TraceStep } from '@/src/lib/types'
import { useOnline } from '@/src/lib/useOnline'

const STEP_REVEAL_MS = 380 // the trace appears step by step after the run returns

type Status = 'loading' | 'no_token' | 'invalid_token' | 'idle' | 'running' | 'revealing' | 'done' | 'error'

const MODE_LABEL: Record<string, string> = {
  loop: 'AI with tools (loop)',
  single: 'AI step in a workflow',
  rules: 'Simple rules (no AI)',
}

function toProposal(p: AgentProposal): Proposal {
  return {
    id: p.id,
    customerLabel: p.customer_label,
    kind: p.kind,
    sendWindow: p.send_window,
    reason: p.reason,
    messageText: p.message_text,
    messageLang: p.message_lang,
    englishGloss: p.english_gloss,
    neighbour: p.neighbour ? { name: p.neighbour.name, distanceM: p.neighbour.distance_m } : null,
    status: p.status === 'superseded' ? 'dismissed' : p.status,
  }
}

// M5 Plan: the growth agent's daily plan with its trace. Nothing is sent by the app:
// "Send on WhatsApp" opens WhatsApp with the message ready and the merchant taps send.
export default function MerchantPlanPage() {
  const online = useOnline()
  const [status, setStatus] = useState<Status>('loading')
  const [shopName, setShopName] = useState('')
  const [dataMode, setDataMode] = useState<DataMode | null>(null)
  const [run, setRun] = useState<AgentRunResponse['run']>(null)
  const [visibleSteps, setVisibleSteps] = useState<TraceStep[]>([])
  const [proposals, setProposals] = useState<Proposal[]>([])
  const [toast, setToast] = useState<{ msg: string; variant: 'success' | 'error' } | null>(null)
  const [errorMsg, setErrorMsg] = useState('')

  const show = (r: AgentRunResponse) => {
    setRun(r.run)
    setVisibleSteps((r.run?.trace ?? []) as TraceStep[])
    setProposals(r.proposals.filter((p) => p.status === 'proposed' || p.status === 'opened').map(toProposal))
  }

  const load = useCallback(async () => {
    if (!tokens.merchant()) return setStatus('no_token')
    try {
      const [latest, dash] = await Promise.all([api.latestRun(), api.dashboard()])
      setShopName(dash.shop.name)
      setDataMode(dash.data_mode)
      if (latest.run) {
        show(latest)
        setStatus('done')
      } else setStatus('idle')
    } catch (e) {
      if (e instanceof ApiClientError && e.status === 401) setStatus(e.code === 'merchant_token_invalid' ? 'invalid_token' : 'no_token')
      else setStatus('error')
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const makePlan = async () => {
    setStatus('running')
    setVisibleSteps([])
    setProposals([])
    setRun(null)
    try {
      const r = await api.agentRun()
      setRun(r.run)
      setStatus('revealing')
      const steps = (r.run?.trace ?? []) as TraceStep[]
      for (const step of steps) {
        await new Promise((res) => setTimeout(res, STEP_REVEAL_MS))
        setVisibleSteps((prev) => [...prev, step])
      }
      setProposals(r.proposals.map(toProposal))
      setStatus('done')
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : 'Something went wrong while checking your shop.')
      setStatus('error')
    }
  }

  const handleSend = async (id: number) => {
    const p = proposals.find((x) => x.id === id)
    if (!p) return
    // Open the tab synchronously (popup blockers), then point it at the wa.me link.
    const w = window.open('', '_blank')
    try {
      const r = await api.openNudge(id)
      if (w) w.location.href = r.whatsapp_url
      else window.location.href = r.whatsapp_url
      setProposals((prev) => prev.map((x) => (x.id === id ? { ...x, status: 'opened' } : x)))
      setToast({ msg: `WhatsApp opened for ${p.customerLabel}. You tap send.`, variant: 'success' })
    } catch (e) {
      w?.close()
      setToast({ msg: e instanceof Error ? e.message : 'Could not open WhatsApp. Use Copy message.', variant: 'error' })
    }
  }

  const handleSkip = async (id: number) => {
    setProposals((prev) => prev.filter((x) => x.id !== id))
    try {
      await api.dismissNudge(id)
    } catch {
      // the card is gone either way; the next plan replaces unsent proposals
    }
  }

  if (status === 'no_token') return <MerchantStart />
  if (status === 'invalid_token') return <MerchantStart invalid />
  if (!online) {
    return (
      <div className="min-h-screen bg-paper flex items-center justify-center">
        <ErrorState title="You are offline" description="Check your connection and try again." onRetry={load} />
      </div>
    )
  }

  const running = status === 'running' || status === 'revealing'
  const madeAt = run?.created_at ? new Date(run.created_at).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : null

  return (
    <div className="flex min-h-screen bg-paper">
      <MerchantSideRail shopName={shopName || undefined} />

      <main className="flex-1 min-w-0 flex flex-col max-w-[480px] mx-auto lg:max-w-3xl pb-24 lg:pb-10">
        <DataRibbon mode={dataMode} />

        <div className="flex flex-col px-4 pt-4 lg:px-8">
          <div className="flex items-center justify-between pb-3">
            <PhirAanaLogo size="xs" />
            {shopName && (
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-card text-ink text-xs font-medium border-2 border-warmBorder">
                <span>{shopName}</span>
              </div>
            )}
          </div>

          <h1 className="text-[28px] leading-[36px] font-bold text-ink tracking-tight mb-3">Today&apos;s plan</h1>

          <button
            type="button"
            onClick={makePlan}
            disabled={running || status === 'loading'}
            className="w-full h-[52px] rounded-btn bg-ink text-card font-bold text-base flex items-center justify-center gap-2 active:translate-x-0.5 active:translate-y-0.5 transition-all cursor-pointer mb-4 disabled:opacity-60"
            style={{ boxShadow: '3px 3px 0px rgba(16, 26, 43, 0.15)' }}
          >
            <Sparkles className="w-5 h-5 text-amber" />
            <span>{running ? 'Checking your shop…' : status === 'done' ? 'Make a new plan' : "Make today's plan"}</span>
          </button>

          {status === 'loading' && <LoadingSkeleton lines={4} />}

          {status === 'idle' && (
            <p className="text-sm text-muted mb-4">
              The plan checks your customers who agreed to offers, your quiet hours, the weather and your neighbours, then suggests up to 3 messages.
            </p>
          )}

          {run && !running && (
            <p className="text-xs text-muted mb-2">
              Made by: <span className="font-bold text-ink">{MODE_LABEL[run.mode] ?? run.mode}</span>
              {run.provider !== 'none' ? ` · ${run.provider}/${run.model}` : ''}
              {run.duration_ms !== null ? ` · ${(run.duration_ms / 1000).toFixed(1)} s` : ''}
              {madeAt ? ` · ${madeAt}` : ''}
            </p>
          )}

          {run?.fallback_used && !running && (
            <div className="bg-amber/20 border-2 border-amber rounded-card p-3 mb-3 text-sm font-medium text-ink">
              The AI was unavailable, so simple rules made this plan.
            </div>
          )}

          {status === 'error' && <ErrorState title="Could not make today's plan" description={errorMsg} onRetry={makePlan} />}

          {(running || status === 'done') && visibleSteps.length > 0 && <TraceTimeline steps={visibleSteps} isLoading={running} />}
          {status === 'running' && <LoadingSkeleton lines={4} />}

          {status === 'done' && proposals.length === 0 && (
            <EmptyState
              title="No one to message today. That's fine."
              description={visibleSteps.find((s) => s.type === 'guardrail')?.summary ?? 'Customers who agreed to offers were messaged in the last 7 days, or nobody has agreed yet.'}
            />
          )}

          {status === 'done' && proposals.length > 0 && (
            <div className="flex flex-col gap-4">
              {proposals.map((p) => (
                <ProposalCard key={p.id} proposal={p} onSend={handleSend} onSkip={handleSkip} />
              ))}
            </div>
          )}

          <div className="text-center mt-5 mb-2">
            <p className="text-[13px] text-muted font-medium flex items-center justify-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-teal shrink-0" />
              <span>You tap send. Nothing goes out by itself.</span>
            </p>
          </div>
        </div>
      </main>

      <div className="lg:hidden">
        <MerchantTabBar />
      </div>

      {toast && <Toast message={toast.msg} variant={toast.variant} onClose={() => setToast(null)} />}
    </div>
  )
}
