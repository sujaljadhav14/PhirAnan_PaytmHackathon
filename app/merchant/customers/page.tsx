'use client'
import React, { useCallback, useEffect, useState } from 'react'
import { Search, Gift } from 'lucide-react'
import { DataRibbon } from '@/src/components/Ribbon'
import { MerchantTabBar, MerchantSideRail } from '@/src/components/MerchantNav'
import { MerchantStart } from '@/src/components/MerchantStart'
import { EmptyState, ErrorState, LoadingSkeleton } from '@/src/components/States'
import { Toast } from '@/src/components/Toast'
import { api, ApiClientError, tokens, type DataMode } from '@/src/lib/api'
import type { CustomerRow } from '@/src/lib/types'
import { useOnline } from '@/src/lib/useOnline'

type Status = 'loading' | 'no_token' | 'invalid_token' | 'error' | 'ready'

// M6 Customers: masked labels only; customer_ref is opaque and per shop.
export default function MerchantCustomersPage() {
  const online = useOnline()
  const [status, setStatus] = useState<Status>('loading')
  const [shopName, setShopName] = useState('')
  const [dataMode, setDataMode] = useState<DataMode | null>(null)
  const [customers, setCustomers] = useState<CustomerRow[]>([])
  const [query, setQuery] = useState('')
  const [toast, setToast] = useState<{ msg: string; variant: 'success' | 'error' } | null>(null)
  const loading = status === 'loading'

  const load = useCallback(async () => {
    if (!tokens.merchant()) return setStatus('no_token')
    setStatus('loading')
    try {
      const [list, dash] = await Promise.all([api.customers(), api.dashboard()])
      setCustomers(
        list.map((c) => ({
          customerRef: c.customer_ref,
          customerLabel: c.customer_label,
          visits: c.visits,
          lastVisitDays: c.last_visit_days,
          consentActive: c.consent_active,
          rewardDue: c.reward_due,
        }))
      )
      setShopName(dash.shop.name)
      setDataMode(dash.data_mode)
      setStatus('ready')
    } catch (e) {
      if (e instanceof ApiClientError && e.status === 401) setStatus(e.code === 'merchant_token_invalid' ? 'invalid_token' : 'no_token')
      else setStatus('error')
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const filtered = customers.filter((c) => c.customerLabel.toLowerCase().includes(query.toLowerCase()))

  const handleMarkGiven = async (ref: string) => {
    try {
      await api.rewardGiven(ref)
      setCustomers((prev) => prev.map((c) => (c.customerRef === ref ? { ...c, rewardDue: false } : c)))
      setToast({ msg: 'Reward marked as given', variant: 'success' })
    } catch (e) {
      setToast({ msg: e instanceof Error ? e.message : 'Could not save. Try again.', variant: 'error' })
    }
  }

  if (status === 'no_token') return <MerchantStart />
  if (status === 'invalid_token') return <MerchantStart invalid />
  if (!online || status === 'error') {
    return (
      <div className="min-h-screen bg-paper flex items-center justify-center">
        <ErrorState
          title={online ? 'Could not load customers' : 'You are offline'}
          description={online ? 'Please try again in a moment.' : 'Check your connection and try again.'}
          onRetry={load}
        />
      </div>
    )
  }

  return (
    <div className="flex min-h-screen bg-paper">
      <MerchantSideRail shopName={shopName || undefined} />

      <main className="flex-1 min-w-0 flex flex-col max-w-[480px] mx-auto lg:max-w-3xl pb-24 lg:pb-10">
        <DataRibbon mode={dataMode} />

        <div className="flex flex-col px-4 pt-4 lg:px-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <span className="text-teal text-xs font-bold tracking-[2px] uppercase">{shopName}</span>
              <h1 className="text-[28px] leading-[36px] font-bold text-ink tracking-tight">Customers</h1>
            </div>
            <span className="text-sm font-bold text-muted">{customers.length} total</span>
          </div>
          {/* Search box */}
          <div className="relative mb-4">
            <Search className="w-4 h-4 text-muted absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name or masked number…"
              className="w-full h-12 bg-card border-2 border-warmBorder rounded-card pl-10 pr-4 text-sm text-ink placeholder:text-muted/70 focus:border-ink focus:outline-none"
            />
          </div>

          {loading ? (
            <LoadingSkeleton lines={5} />
          ) : filtered.length === 0 ? (
            <EmptyState
              title="No customers found"
              description={query ? 'Try a different search.' : 'Customers appear here once they scan your join QR.'}
            />
          ) : (
            <div className="flex flex-col gap-2.5">
              {filtered.map((c) => (
                <div
                  key={c.customerRef}
                  className="bg-card border-2 border-warmBorder rounded-card p-4 flex items-center justify-between gap-3"
                  style={{ boxShadow: '3px 3px 0px rgba(16, 26, 43, 0.06)' }}
                >
                  <div className="flex flex-col gap-1">
                    <span className="text-base font-bold text-ink">{c.customerLabel}</span>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
                      <span>{c.visits} visit{c.visits !== 1 ? 's' : ''}</span>
                      <span>·</span>
                      <span>
                        {c.lastVisitDays === 0
                          ? 'Today'
                          : c.lastVisitDays === 1
                          ? '1 day ago'
                          : `${c.lastVisitDays} days ago`}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-1.5 shrink-0">
                    <span
                      className={`text-xs font-bold px-2.5 py-1 rounded-chip border ${
                        c.consentActive
                          ? 'bg-teal/10 text-teal border-teal/30'
                          : 'bg-paper text-muted border-warmBorder'
                      }`}
                    >
                      {c.consentActive ? 'Offers on' : 'Offers off'}
                    </span>

                    {c.rewardDue && (
                      <button
                        type="button"
                        onClick={() => handleMarkGiven(c.customerRef)}
                        className="min-h-[36px] px-3 py-1 bg-amber text-ink border-2 border-ink rounded-chip text-xs font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Gift className="w-3.5 h-3.5" />
                        <span>Reward due · Mark given</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

        </div>
      </main>

      <div className="lg:hidden">
        <MerchantTabBar />
      </div>

      {toast && <Toast message={toast.msg} variant={toast.variant} onClose={() => setToast(null)} />}
    </div>
  )
}
