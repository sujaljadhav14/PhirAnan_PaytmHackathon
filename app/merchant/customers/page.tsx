'use client'
import React, { useState, useEffect } from 'react'
import { Search, Gift } from 'lucide-react'
import { Ribbon } from '@/src/components/Ribbon'
import { MerchantTabBar, MerchantSideRail } from '@/src/components/MerchantNav'
import { EmptyState, ErrorState, LoadingSkeleton } from '@/src/components/States'
import { Toast } from '@/src/components/Toast'
import { getCustomers, getDashboardData } from '@/src/lib/data'
import type { CustomerRow } from '@/src/lib/types'

export default function MerchantCustomersPage() {
  const { shop } = getDashboardData()
  const [loading, setLoading] = useState(true)
  const [customers, setCustomers] = useState<CustomerRow[]>([])
  const [query, setQuery] = useState('')
  const [toast, setToast] = useState<string | null>(null)
  const [offline, setOffline] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => {
      setCustomers(getCustomers())
      setLoading(false)
    }, 250)
    const onOff = () => setOffline(true)
    const onOn = () => setOffline(false)
    window.addEventListener('offline', onOff)
    window.addEventListener('online', onOn)
    return () => {
      clearTimeout(t)
      window.removeEventListener('offline', onOff)
      window.removeEventListener('online', onOn)
    }
  }, [])

  const filtered = customers.filter((c) =>
    c.customerLabel.toLowerCase().includes(query.toLowerCase())
  )

  const handleMarkGiven = (ref: string) => {
    setCustomers((prev) =>
      prev.map((c) => (c.customerRef === ref ? { ...c, rewardDue: false } : c))
    )
    setToast('Reward marked as given')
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
          <div className="flex items-center justify-between mb-4">
            <div>
              <span className="text-teal text-xs font-bold tracking-[2px] uppercase">
                {shop.name}
              </span>
              <h1 className="text-[28px] leading-[36px] font-bold text-ink tracking-tight">
                Customers
              </h1>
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

          <p className="text-center text-xs text-muted mt-6">
            Concept screen with sample data
          </p>
        </div>
      </main>

      <div className="lg:hidden">
        <MerchantTabBar />
      </div>

      {toast && <Toast message={toast} variant="success" onClose={() => setToast(null)} />}
    </div>
  )
}
