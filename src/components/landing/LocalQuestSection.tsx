'use client'
import React, { useState } from 'react'
import { Check } from 'lucide-react'

const PINS = [
  { id: 'pin-1', spot: 'top-[12%] left-[6%]', visited: true },
  { id: 'pin-2', spot: 'top-[42%] right-[6%]', visited: true },
  { id: 'pin-3', spot: 'bottom-[30%] left-[10%]', visited: false },
] as const

export function LocalQuestSection() {
  const [selected, setSelected] = useState<string>('pin-3')
  const active = PINS.find((p) => p.id === selected) ?? PINS[2]

  return (
    <section id="local-quest" className="bg-paper py-20 md:py-28 border-t-2 border-warmBorder scroll-mt-20">
      <div className="max-w-[1180px] mx-auto px-6 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-5">
          <span className="text-xs font-bold tracking-[2px] uppercase text-teal block mb-3">The lane quest</span>
          <h2 className="text-3xl md:text-[40px] md:leading-[48px] font-bold text-ink tracking-tight mb-5">Your lane. Your next stop.</h2>
          <p className="text-lg text-ink mb-3">Every week, a small quest: visit a few different shops on your lane.</p>
          <p className="text-base text-muted leading-relaxed">
            Shops you have visited show their name on your map. The others stay a &ldquo;?&rdquo; until you find them. Rewards are set by
            each shop.
          </p>
        </div>

        <div className="lg:col-span-7">
          <div className="bg-card border-2 border-warmBorder rounded-card-lg p-5 sm:p-6" style={{ boxShadow: '6px 6px 0px rgba(16, 26, 43, 0.10)' }} aria-label="Interactive illustration of a lane map">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <span className="text-[11px] font-bold tracking-[2px] uppercase text-teal">Lane map</span>
                <p className="text-sm text-muted mt-0.5">Tap a pin on the map</p>
              </div>
              <span className="h-2.5 w-20 rounded-full bg-warmBorder mt-1" aria-hidden="true" />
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

              {PINS.map((pin) => {
                const isSelected = pin.id === active.id
                return (
                  <button
                    key={pin.id}
                    type="button"
                    onClick={() => setSelected(pin.id)}
                    className={`absolute ${pin.spot} flex items-center gap-2 pl-1.5 pr-3 h-11 rounded-full border-2 transition-colors ${
                      isSelected ? 'bg-ink text-card border-ink' : 'bg-card text-ink border-warmBorder'
                    }`}
                    aria-pressed={isSelected}
                    aria-label={pin.visited ? 'Visited shop pin' : 'Unvisited shop pin'}
                  >
                    <span
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                        pin.visited ? 'bg-amber text-ink' : 'bg-paper text-dashedPin border-2 border-dashed border-dashedPin'
                      }`}
                    >
                      {pin.visited ? <Check className="w-4 h-4" /> : '?'}
                    </span>
                    <span className="text-sm font-bold whitespace-nowrap">{pin.visited ? 'Visited' : 'Not yet visited'}</span>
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
                      {active.visited ? 'Visited shop' : 'Not yet visited'}
                    </span>
                    <p className="text-sm font-bold text-ink truncate">
                      {active.visited ? 'Visited shops show their details on your map.' : 'Visit nearby shops to unlock them on your map.'}
                    </p>
                  </div>
                  <span className="h-2.5 w-16 rounded-full bg-warmBorder shrink-0" aria-hidden="true" />
                </div>
                <div className="w-full h-2 rounded-full bg-mapBlock overflow-hidden" aria-hidden="true" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
