import React from 'react'
import { Coffee, Croissant, Citrus, Compass } from 'lucide-react'

const PINS = [
  { id: 'pin-1', icon: Coffee, spot: 'top-[14%] left-[10%]', visited: true },
  { id: 'pin-2', icon: Croissant, spot: 'top-[38%] left-[42%]', visited: true },
  { id: 'pin-3', icon: Citrus, spot: 'top-[26%] right-[8%]', visited: false },
] as const

/** Hero drawing: a tilted paper map with generic shop pins, a "you are here" dot and a neutral quest card. */
export function HeroMapVisual() {
  return (
    <div
      className="relative w-full max-w-[520px] mx-auto rounded-card-lg bg-card border-2 border-warmBorder p-5 sm:p-6"
      style={{ boxShadow: '6px 6px 0px rgba(16, 26, 43, 0.14)' }}
      aria-label="Illustration of a lane map with shop pins and a weekly quest"
    >
      <div className="flex items-center justify-between gap-2 mb-4">
        <span className="text-[11px] font-bold tracking-[2px] uppercase text-teal">Lane passport</span>
        <span className="h-2.5 w-20 rounded-full bg-warmBorder/80" aria-hidden="true" />
      </div>

      {/* Drawn map: warm blocks with hard offset shadows, a park, a dashed walking path */}
      <div className="relative h-[300px] sm:h-[340px] rounded-card bg-paper overflow-hidden border-2 border-warmBorder">
        <div className="absolute inset-0" style={{ perspective: '700px' }} aria-hidden="true">
          <div className="absolute inset-[-10%]" style={{ transform: 'rotateX(38deg) rotateZ(-8deg)' }}>
            <div className="absolute top-[6%] left-[6%] w-[30%] h-[22%] rounded-2xl bg-mapBlock shadow-map-block" />
            <div className="absolute top-[6%] left-[42%] w-[30%] h-[20%] rounded-2xl bg-mapBlock shadow-map-block" />
            <div className="absolute top-[6%] left-[78%] w-[20%] h-[26%] rounded-2xl bg-mapPark shadow-map-block" />
            <div className="absolute top-[36%] left-[6%] w-[26%] h-[28%] rounded-2xl bg-mapBlock shadow-map-block" />
            <div className="absolute top-[34%] left-[38%] w-[36%] h-[26%] rounded-2xl bg-mapBlock shadow-map-block" />
            <div className="absolute top-[38%] left-[80%] w-[18%] h-[24%] rounded-2xl bg-mapBlock shadow-map-block" />
            <div className="absolute top-[70%] left-[6%] w-[40%] h-[22%] rounded-2xl bg-mapBlock shadow-map-block" />
            <div className="absolute top-[68%] left-[52%] w-[46%] h-[24%] rounded-2xl bg-mapPark shadow-map-block" />
          </div>
          <svg className="absolute inset-0 w-full h-full" viewBox="0 0 480 340" fill="none">
            <path d="M90 70 C 150 120, 210 110, 236 150 C 270 200, 330 160, 400 110" stroke="#F2A33A" strokeWidth="3" strokeDasharray="7 7" strokeLinecap="round" />
          </svg>
        </div>

        {PINS.map((pin) => {
          const Icon = pin.icon
          return (
            <div key={pin.id} className={`absolute ${pin.spot} flex flex-col items-center`} aria-hidden="true">
              <div
                className={`w-11 h-11 rounded-full flex items-center justify-center shadow-pin ${
                  pin.visited ? 'bg-amber border-[3px] border-card text-ink' : 'bg-card border-2 border-dashed border-dashedPin text-dashedPin'
                }`}
              >
                <Icon className="w-5 h-5" strokeWidth={2} />
              </div>
              <span className="mt-1.5 h-3 w-12 rounded-full bg-card border border-warmBorder shadow-sm" />
            </div>
          )
        })}

        {/* You are here */}
        <div className="absolute bottom-[30%] left-[30%] w-10 h-10 flex items-center justify-center" aria-label="You are here">
          <span className="absolute w-10 h-10 rounded-full bg-teal/20" />
          <span className="relative w-4 h-4 rounded-full bg-teal border-2 border-card" />
        </div>

        {/* Quest strip */}
        <div className="absolute bottom-3 inset-x-3 rounded-card bg-card border-2 border-warmBorder px-4 py-3 flex items-center justify-between gap-4 shadow-card">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-chip bg-amber/25 flex items-center justify-center text-ink shrink-0">
              <Compass className="w-4 h-4" />
            </div>
            <div className="flex flex-col gap-1.5 min-w-0">
              <span className="h-2.5 w-24 rounded-full bg-teal/30" aria-hidden="true" />
              <span className="h-3 w-40 sm:w-48 rounded-full bg-warmBorder" aria-hidden="true" />
            </div>
          </div>
          <div className="w-16 sm:w-20 h-2 rounded-full bg-mapBlock overflow-hidden shrink-0" aria-hidden="true" />
        </div>
      </div>

      {/* Neutral stamp placeholders */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2" aria-hidden="true">
        <span className="h-2.5 w-20 rounded-full bg-warmBorder" />
        <div className="flex items-center gap-2">
          {PINS.map((pin) => (
            <span
              key={pin.id}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-chip border-2 ${
                pin.visited ? 'bg-card border-warmBorder' : 'bg-paper border-dashed border-dashedPin'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${pin.visited ? 'bg-amber' : 'bg-dashedPin'}`} />
              <span className="h-2 w-10 rounded-full bg-warmBorder" />
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
