'use client'
import React, { useCallback, useEffect, useState } from 'react'
import { BarChart3, Award, Send, Store, Info } from 'lucide-react'
import { DataRibbon } from '@/src/components/Ribbon'
import { MerchantTabBar, MerchantSideRail } from '@/src/components/MerchantNav'
import { MerchantStart } from '@/src/components/MerchantStart'
import { ErrorState, LoadingSkeleton } from '@/src/components/States'
import { api, ApiClientError, tokens, type ScoreboardResponse } from '@/src/lib/api'
import { config } from '@/src/config'
import { useOnline } from '@/src/lib/useOnline'

type State = { kind: 'loading' } | { kind: 'no_token' } | { kind: 'invalid_token' } | { kind: 'error' } | { kind: 'ready'; data: ScoreboardResponse }

// M7 Scoreboard. Every number comes from GET /api/merchant/scoreboard. Honest wording:
// "followed by a visit within N days", never "caused"; counts only below the minimum.
export default function MerchantScoreboardPage() {
  const online = useOnline()
  const [state, setState] = useState<State>({ kind: 'loading' })

  const load = useCallback(async () => {
    if (!tokens.merchant()) return setState({ kind: 'no_token' })
    setState({ kind: 'loading' })
    try {
      setState({ kind: 'ready', data: await api.scoreboard() })
    } catch (e) {
      if (e instanceof ApiClientError && e.status === 401) setState({ kind: e.code === 'merchant_token_invalid' ? 'invalid_token' : 'no_token' })
      else setState({ kind: 'error' })
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  if (state.kind === 'no_token') return <MerchantStart />
  if (state.kind === 'invalid_token') return <MerchantStart invalid />
  if (!online || state.kind === 'error') {
    return (
      <div className="min-h-screen bg-paper flex items-center justify-center">
        <ErrorState
          title={online ? 'Could not load the scoreboard' : 'You are offline'}
          description={online ? 'Please try again in a moment.' : 'Check your connection and try again.'}
          onRetry={load}
        />
      </div>
    )
  }

  const data = state.kind === 'ready' ? state.data : null
  const days = config.scoreboard.returnWindowDays

  return (
    <div className="flex min-h-screen bg-paper">
      <MerchantSideRail />

      <main className="flex-1 min-w-0 flex flex-col max-w-[480px] mx-auto lg:max-w-3xl pb-24 lg:pb-10">
        <DataRibbon mode={data?.data_mode} />

        <div className="flex flex-col px-4 pt-4 lg:px-8">
          <header className="pt-2 pb-3 flex items-center justify-between">
            <h1 className="text-[28px] leading-[36px] font-bold text-ink tracking-tight">Scoreboard</h1>
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface-container text-muted">
              <BarChart3 className="w-5 h-5" />
            </span>
          </header>

          {!data ? (
            <LoadingSkeleton lines={6} />
          ) : (
            <div className="flex flex-col gap-4">
              <section className="bg-card rounded-[18px] p-5 border-2 border-warmBorder" style={{ boxShadow: '3px 3px 0px rgba(16, 26, 43, 0.08)' }}>
                <div className="flex items-start justify-between">
                  <div className="flex flex-col">
                    <span className="text-[44px] font-bold text-ink leading-[48px] tracking-tight">{data.stamps_week}</span>
                    <p className="text-base text-muted mt-1 font-medium">Stamps in the last 7 days</p>
                    <p className="text-xs text-muted mt-1">
                      {data.unique_customers} customer{data.unique_customers === 1 ? '' : 's'} · {data.repeat_customers} regular{data.repeat_customers === 1 ? '' : 's'} (2+ visits)
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-amber/20 flex items-center justify-center text-ink">
                    <Award className="w-5 h-5" />
                  </div>
                </div>
              </section>

              <section className="bg-card rounded-[18px] p-5 border-2 border-warmBorder" style={{ boxShadow: '3px 3px 0px rgba(16, 26, 43, 0.08)' }}>
                <div className="flex items-start justify-between">
                  <div className="flex flex-col">
                    {data.show_ratio ? (
                      <>
                        <span className="text-[40px] font-bold text-ink leading-[44px] tracking-tight">
                          {data.returned_within_7d} of {data.messages_opened}
                        </span>
                        <p className="text-base text-muted mt-1 font-medium leading-[22px]">
                          messages were followed by a visit within {days} days
                        </p>
                      </>
                    ) : (
                      <>
                        <span className="text-[28px] font-bold text-ink leading-[34px] tracking-tight">
                          {data.messages_opened} opened · {data.returned_within_7d} came back
                        </span>
                        <p className="text-sm text-teal font-bold mt-1">
                          {data.messages_opened === 0 ? 'No messages sent yet.' : 'Too few messages to read much into.'}
                        </p>
                      </>
                    )}
                  </div>
                  <div className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-muted">
                    <Send className="w-5 h-5" />
                  </div>
                </div>

                {data.show_ratio && (
                  <div aria-label={`${data.returned_within_7d} out of ${data.messages_opened} returned`} className="flex flex-row flex-wrap items-center gap-2 mt-4">
                    {Array.from({ length: data.messages_opened }).map((_, idx) =>
                      idx < data.returned_within_7d ? (
                        <div key={idx} className="w-[14px] h-[14px] rounded-full bg-amber border border-ink flex items-center justify-center" title={`Visited within ${days} days`}>
                          <span className="w-[4px] h-[4px] rounded-full bg-ink" />
                        </div>
                      ) : (
                        <div key={idx} className="w-[14px] h-[14px] rounded-full bg-mapBlock border-[1.5px] border-warmBorder" title="No visit logged" />
                      )
                    )}
                  </div>
                )}

                <p className="text-[13px] text-muted mt-3 leading-[1.4] flex items-start gap-1.5 pt-1">
                  <Info className="w-4 h-4 text-muted mt-0.5 shrink-0" />
                  <span>{data.notes.returned}</span>
                </p>
              </section>

              <section className="bg-card rounded-[18px] p-5 border-2 border-warmBorder" style={{ boxShadow: '3px 3px 0px rgba(16, 26, 43, 0.08)' }}>
                <div className="flex items-start justify-between">
                  <div className="flex flex-col">
                    <span className="text-[44px] font-bold text-ink leading-[48px] tracking-tight">{data.new_via_neighbour}</span>
                    <p className="text-base text-muted mt-1 font-medium">New customers from neighbours (last 7 days)</p>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-teal/15 flex items-center justify-center text-teal">
                    <Store className="w-5 h-5" />
                  </div>
                </div>
              </section>
            </div>
          )}
        </div>
      </main>

      <div className="lg:hidden">
        <MerchantTabBar />
      </div>
    </div>
  )
}
