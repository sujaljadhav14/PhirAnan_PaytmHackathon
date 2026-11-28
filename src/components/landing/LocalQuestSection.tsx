'use client'
import React, { useState } from 'react'
import { Check } from 'lucide-react'
import { LANDING_LANE_NAME, LANDING_QUEST, LANDING_SHOPS } from '@/src/lib/mock/landing'
import { IllustrationTag } from './IllustrationTag'

// Marker positions on the drawn lane (percent of the canvas)
const SPOTS: Record<string, string> = {
  sharma: 'top-[12%] left-[6%]',
  meena: 'top-[42%] right-[6%]',
  ravi: 'bottom-[30%] left-[10%]',
}

export function LocalQuestSection() {
  const [selected, setSelected] = useState<string>('ravi')
  const active = LANDING_SHOPS.find((s) => s.id === selected) ?? LANDING_SHOPS[2]

  return (
    <section id="local-quest" className="bg-paper py-20 md:py-28 border-t-2 border-warmBorder scroll-mt-20">
      <div className="max-w-[1180px] mx-auto px-6 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-5">
          <span className="text-xs font-bold tracking-[2px] uppercase text-teal block mb-3">The lane quest</span>
          <h2 className="text-3xl md:text-[40px] md:leading-[48px] font-bold text-ink tracking-tight mb-5">Your lane. Your next stop.</h2>
          <p className="text-lg text-ink mb-3">Every week, a small quest: visit a few different shops on your lane.</p>
          <p className="text-base text-muted leading-relaxed">
            Shops you have visited show their name on your map. The others stay a “?” until you find them. Rewards are set by
            each shop.
          </p>
        </div>

        <div className="lg:col-span-7">
          <div className="bg-card border-2 border-warmBorder rounded-card-lg p-5 sm:p-6" style={{ boxShadow: '6px 6px 0px rgba(16, 26, 43, 0.10)' }} aria-label={`Drawing of ${LANDING_LANE_NAME} with three shops`}>
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <span className="text-[11px] font-bold tracking-[2px] uppercase text-teal">{LANDING_LANE_NAME}</span>
                <p className="text-sm text-muted mt-0.5">Tap a shop on the drawing</p>
              </div>
              <IllustrationTag />
            </div>

            <div className="relative h-[320px] rounded-card bg-paper border-2 border-warmBorder overflow-hidden">
              <div className="absolute inset-0" style={{ perspective: '700px' }} aria-hidden="true">
                <div className="absolute inset-[-8%]" style={{ transform: 'rotateX(35deg) rotateZ(-6deg)' }}>
                  <div className="absolute top-[6%] left-[5%] w-[28%] h-[26%] rounded-2xl bg-mapBlock shadow-map-block" />
                  <div className="absolute top-[6%] left-[38%] w-[30%] h-[22%] rounded-2xl bg-mapBlock shadow-map-block" />
                  <div className="absolute top-[6%] left-[73%] w-[24%] h-[32%] rounded-2xl bg-mapPark shadow-map-block" />
                  <div className="absolute top-[40%] left-[5%] w-[24%] h-[28%] rounded-2xl bg-mapBlock shadow-map-block" />
                  <div className="absolute top-[36%] left-[34%] w-[34%] h-[30%] rounded-2xl bg-mapBlock shadow-map-block" />
                  <div className="absolute top-[44%] left-[73%] w-[24%] h-[24%] rounded-2xl bg-mapBlock shadow-map-block" />
                </div>
                <svg className="absolute inset-0 w-full h-full" viewBox="0 0 600 320" fill="none">
                  <path d="M120 60 C 210 110, 340 100, 470 150 C 380 200, 230 200, 150 220" stroke="#F2A33A" strokeWidth="3" strokeDasharray="7 7" strokeLinecap="round" />
                </svg>
              </div>

              {LANDING_SHOPS.map((shop) => {
                const isSelected = shop.id === active.id
                return (
                  <button
                    key={shop.id}
                    type="button"
                    onClick={() => setSelected(shop.id)}
                    className={`absolute ${SPOTS[shop.id]} flex items-center gap-2 pl-1.5 pr-3 h-11 rounded-full border-2 transition-colors ${
                      isSelected ? 'bg-ink text-card border-ink' : 'bg-card text-ink border-warmBorder'
                    }`}
                    aria-pressed={isSelected}
                  >
                    <span
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                        shop.collected ? 'bg-amber text-ink' : 'bg-paper text-dashedPin border-2 border-dashed border-dashedPin'
                      }`}
                    >
                      {shop.collected ? <Check className="w-4 h-4" /> : '?'}
                    </span>
                    <span className="text-sm font-bold whitespace-nowrap">{shop.collected ? shop.name : 'Not yet visited'}</span>
                  </button>
                )
              })}

              <div className="absolute bottom-[34%] left-[46%] w-10 h-10 flex items-center justify-center" aria-label="You are here">
                <span className="absolute w-10 h-10 rounded-full bg-teal/20" />
                <span className="relative w-4 h-4 rounded-full bg-teal border-2 border-card" />
              </div>

              <div className="absolute bottom-3 inset-x-3 rounded-card bg-card border-2 border-warmBorder px-4 py-3 shadow-card">
                <div className="flex items-center justify-between gap-3 mb-2">
                  <div className="min-w-0">
                    <span className="text-[10px] font-bold tracking-[2px] uppercase text-teal">
                      {active.collected ? `Stamped · ${active.name}` : 'Not yet visited · ' + active.category}
                    </span>
                    <p className="text-sm font-bold text-ink truncate">
                      {active.collected ? 'You have a stamp here.' : 'Visit this shop to finish the quest.'}
                    </p>
                  </div>
                  <span className="text-xs font-bold text-ink shrink-0">
                    {LANDING_QUEST.done} of {LANDING_QUEST.target} shops
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-mapBlock overflow-hidden">
                  <div className="h-full rounded-full bg-amber" style={{ width: `${(LANDING_QUEST.done / LANDING_QUEST.target) * 100}%` }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
