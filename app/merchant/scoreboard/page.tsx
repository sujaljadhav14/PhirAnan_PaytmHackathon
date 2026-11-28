'use client'
import React, { useState, useEffect } from 'react'
import { BarChart3, Award, Send, Store, Info } from 'lucide-react'
import { Ribbon } from '@/src/components/Ribbon'
import { MerchantTabBar, MerchantSideRail } from '@/src/components/MerchantNav'
import { ErrorState, LoadingSkeleton } from '@/src/components/States'
import { getScoreboard } from '@/src/lib/data'
import { config } from '@/src/config'
import type { ScoreboardData } from '@/src/lib/types'

export default function MerchantScoreboardPage() {
  const [data, setData] = useState<ScoreboardData | null>(null)
  const [tooFewPreview, setTooFewPreview] = useState(false)
  const [offline, setOffline] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setData(getScoreboard()), 200)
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

  const showRatio = data
    ? !tooFewPreview && data.messagesOpened >= config.scoreboard.minMessagesToShowRatio
    : false

  return (
    <div className="flex min-h-screen bg-paper">
      <MerchantSideRail>
        <div />
      </MerchantSideRail>

      <main className="flex-1 flex flex-col max-w-[480px] mx-auto lg:max-w-3xl pb-24 lg:pb-10">
        <Ribbon />

        <div className="flex flex-col px-4 pt-4 lg:px-8">
          {/* Header */}
          <header className="pt-2 pb-3 flex items-center justify-between">
            <h1 className="text-[28px] leading-[36px] font-bold text-ink tracking-tight">
              Scoreboard
            </h1>
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface-container text-muted">
              <BarChart3 className="w-5 h-5" />
            </span>
          </header>

          {!data ? (
            <LoadingSkeleton lines={6} />
          ) : (
            <div className="flex flex-col gap-4">
              {/* Card 1: Stamps this week */}
              <section
                className="bg-card rounded-[18px] p-5 border-2 border-warmBorder"
                style={{ boxShadow: '3px 3px 0px rgba(16, 26, 43, 0.08)' }}
              >
                <div className="flex items-start justify-between">
                  <div className="flex flex-col">
                    <span className="text-[44px] font-bold text-ink leading-[48px] tracking-tight">
                      {data.stampsWeek}
                    </span>
                    <p className="text-base text-muted mt-1 font-medium">Stamps this week</p>
                    <p className="text-xs text-muted mt-1">
                      {data.uniqueCustomers} customers · {data.repeatCustomers} regulars (2+ visits)
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-amber/20 flex items-center justify-center text-ink">
                    <Award className="w-5 h-5" />
                  </div>
                </div>
              </section>

              {/* Card 2: Messages followed by a visit within 7 days */}
              <section
                className="bg-card rounded-[18px] p-5 border-2 border-warmBorder"
                style={{ boxShadow: '3px 3px 0px rgba(16, 26, 43, 0.08)' }}
              >
                <div className="flex items-start justify-between">
                  <div className="flex flex-col">
                    {showRatio ? (
                      <>
                        <span className="text-[40px] font-bold text-ink leading-[44px] tracking-tight">
                          {data.returnedWithin7d} of {data.messagesOpened}
                        </span>
                        <p className="text-base text-muted mt-1 font-medium leading-[22px]">
                          messages were followed by a visit within 7 days
                        </p>
                      </>
                    ) : (
                      <>
                        <span className="text-[32px] font-bold text-ink leading-[38px] tracking-tight">
                          2 opened · 1 came back
                        </span>
                        <p className="text-sm text-teal font-bold mt-1">
                          Too few messages to read much into.
                        </p>
                      </>
                    )}
                  </div>
                  <div className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-muted">
                    <Send className="w-5 h-5" />
                  </div>
                </div>

                {/* Tactile Dots Row when ratio is shown */}
                {showRatio && (
                  <div
                    aria-label={`${data.returnedWithin7d} out of ${data.messagesOpened} returned`}
                    className="flex flex-row items-center gap-2 mt-4"
                  >
                    {Array.from({ length: data.messagesOpened }).map((_, idx) =>
                      idx < data.returnedWithin7d ? (
                        <div
                          key={idx}
                          className="w-[14px] h-[14px] rounded-full bg-amber border border-ink flex items-center justify-center"
                          title="Visited within 7 days"
                        >
                          <span className="w-[4px] h-[4px] rounded-full bg-ink" />
                        </div>
                      ) : (
                        <div
                          key={idx}
                          className="w-[14px] h-[14px] rounded-full bg-mapBlock border-[1.5px] border-warmBorder"
                          title="No visit logged"
                        />
                      )
                    )}
                  </div>
                )}

                {/* Honest caveat note */}
                <p className="text-[13px] text-muted mt-3 leading-[1.4] flex items-start gap-1.5 pt-1">
                  <Info className="w-4 h-4 text-muted mt-0.5 shrink-0" />
                  <span>That is a count, not proof the message caused the visit.</span>
                </p>
              </section>

              {/* Card 3: New customers from neighbours */}
              <section
                className="bg-card rounded-[18px] p-5 border-2 border-warmBorder"
                style={{ boxShadow: '3px 3px 0px rgba(16, 26, 43, 0.08)' }}
              >
                <div className="flex items-start justify-between">
                  <div className="flex flex-col">
                    <span className="text-[44px] font-bold text-ink leading-[48px] tracking-tight">
                      {data.newViaNeighbour}
                    </span>
                    <p className="text-base text-muted mt-1 font-medium">
                      New customers from neighbours
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-teal/15 flex items-center justify-center text-teal">
                    <Store className="w-5 h-5" />
                  </div>
                </div>
              </section>

              {/* UI-only toggle to preview the "too few messages" state */}
              <button
                type="button"
                onClick={() => setTooFewPreview((v) => !v)}
                className="text-xs text-muted underline self-center py-2 cursor-pointer"
              >
                {tooFewPreview ? 'Show 3 of 8 state' : 'Preview "too few messages" state'}
              </button>
            </div>
          )}

          <div className="mt-4 flex flex-col items-center justify-center text-center pb-4">
            <span className="text-xs text-muted font-medium">Concept screen with sample data</span>
          </div>
        </div>
      </main>

      <div className="lg:hidden">
        <MerchantTabBar />
      </div>
    </div>
  )
}
