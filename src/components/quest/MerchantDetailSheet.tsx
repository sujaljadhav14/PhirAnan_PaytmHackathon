'use client'
import React, { useState } from 'react'
import Link from 'next/link'
import { X, MapPin, Sparkles, CheckCircle2, Lock, ExternalLink } from 'lucide-react'
import type { QuestShopNode } from './QuestMap'

interface MerchantDetailSheetProps {
  shop: QuestShopNode | null
  onClose: () => void
  onCollectDemo: (shopId: string) => void
}

export function MerchantDetailSheet({ shop, onClose, onCollectDemo }: MerchantDetailSheetProps) {
  const [simulating, setSimulating] = useState(false)
  const [justCollected, setJustCollected] = useState(false)

  if (!shop) return null

  const handleDemoPay = async () => {
    setSimulating(true)
    await new Promise((r) => setTimeout(r, 700))
    onCollectDemo(shop.id)
    setSimulating(false)
    setJustCollected(true)
    setTimeout(() => setJustCollected(false), 2600)
  }

  return (
    <div
      className="fixed inset-0 z-40 flex items-end md:items-center justify-center md:justify-end bg-alex-ink/25 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={shop.collected ? shop.name : 'Undiscovered shop details'}
    >
      <div
        className="w-full md:w-[420px] md:h-full max-h-[85vh] md:max-h-none bg-alex-surface-lowest rounded-t-[24px] md:rounded-none md:rounded-l-2xl p-6 overflow-y-auto flex flex-col justify-between gap-6"
        style={{ boxShadow: '0 -12px 36px rgba(22, 25, 34, 0.14)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          {/* Mobile pull handle */}
          <div className="w-10 h-1 rounded-full bg-alex-surface-dim mx-auto mb-4 md:hidden" />

          {/* Header */}
          <div className="flex items-start justify-between gap-3 mb-4">
            <div className="flex items-center gap-3">
              <div
                className={`w-12 h-12 rounded-full flex items-center justify-center font-inter font-bold text-lg shrink-0 ${
                  shop.collected
                    ? 'bg-[#F2A33A] text-alex-ink'
                    : 'bg-alex-surface-low border-2 border-dashed border-alex-gold text-alex-gold'
                }`}
              >
                {shop.collected ? shop.name[0] : '?'}
              </div>
              <div>
                <span
                  className={`font-publicSans text-[10px] font-semibold tracking-[0.16em] uppercase inline-block mb-1 ${
                    shop.collected ? 'text-alex-gold' : 'text-[#094CB2]'
                  }`}
                >
                  {shop.collected ? 'COLLECTED SHOP' : 'UNDISCOVERED SHOP'}
                </span>
                <h2 className="font-serif text-xl font-semibold text-alex-ink leading-tight">
                  {shop.collected ? shop.name : 'Nearby Neighbourhood Shop'}
                </h2>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-10 h-10 rounded-full bg-alex-surface-low flex items-center justify-center text-alex-ink hover:bg-alex-surface-high transition-colors shrink-0"
              aria-label="Close details"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Category & Distance */}
          <div className="flex flex-wrap items-center gap-2 mb-5">
            <span className="px-3 py-1 rounded-lg bg-alex-surface-low font-inter text-xs font-medium text-alex-ink capitalize">
              {shop.category}
            </span>
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-alex-surface-low font-inter text-xs font-medium text-alex-muted">
              <MapPin className="w-3.5 h-3.5 text-[#094CB2]" />
              {shop.distanceM} m away
            </span>
            {shop.collected && (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-alex-gold-soft font-inter text-xs font-semibold text-alex-gold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {shop.visits} visit{shop.visits !== 1 ? 's' : ''}
              </span>
            )}
          </div>

          {/* Latest Update */}
          {shop.latestUpdate && (
            <div className="rounded-xl bg-alex-surface-low p-4 mb-3">
              <span className="font-publicSans text-[10px] font-semibold tracking-[0.16em] uppercase text-alex-muted block mb-1">
                LATEST UPDATE (SAMPLE)
              </span>
              <p className="font-inter text-sm text-alex-ink leading-relaxed">
                {shop.latestUpdate}
              </p>
            </div>
          )}

          {/* Current Campaign */}
          {shop.campaign && (
            <div className="rounded-xl bg-alex-gold-soft/60 p-4 mb-3">
              <span className="font-publicSans text-[10px] font-semibold tracking-[0.16em] uppercase text-alex-gold block mb-1">
                CURRENT CAMPAIGN
              </span>
              <p className="font-inter text-sm font-medium text-alex-ink">{shop.campaign}</p>
            </div>
          )}

          {/* Discovery Hint for Undiscovered */}
          {!shop.collected && shop.hint && (
            <div className="rounded-xl bg-alex-surface-low p-4 mb-3">
              <span className="font-publicSans text-[10px] font-semibold tracking-[0.16em] uppercase text-[#094CB2] block mb-1">
                DISCOVERY HINT
              </span>
              <p className="font-inter text-sm text-alex-ink leading-relaxed">{shop.hint}</p>
            </div>
          )}

          {justCollected && (
            <div className="rounded-xl bg-[#136B5E]/10 p-3.5 text-xs font-inter font-medium text-[#136B5E] flex items-center gap-2">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>Demo payment confirmed — shop stamp added to your lane collection.</span>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-3 pt-2">
          <button
            type="button"
            onClick={handleDemoPay}
            disabled={simulating}
            className="w-full py-4 px-5 rounded-lg font-inter text-sm font-semibold text-white bg-gradient-to-br from-[#094CB2] to-[#063580] hover:opacity-95 transition-opacity min-h-[48px] cursor-pointer disabled:opacity-60"
          >
            {simulating ? 'Simulating eligible payment…' : 'Pay with Paytm & Collect'}
          </button>

          <p className="font-inter text-[11px] text-alex-muted flex items-start gap-1.5 leading-snug">
            <Lock className="w-3.5 h-3.5 text-alex-muted shrink-0 mt-0.5" />
            <span>
              Demo payment simulation. In production, a collectible unlocks only after a verified
              eligible Paytm transaction—never from clicking a marker alone.
            </span>
          </p>

          {shop.collected && shop.code && (
            <Link
              href={`/shop/${shop.code}`}
              className="w-full py-3.5 px-5 rounded-lg font-inter text-sm font-semibold text-[#094CB2] bg-alex-surface-high hover:bg-alex-surface-dim transition-colors min-h-[48px] flex items-center justify-center gap-1.5"
            >
              <span>View full shop card</span>
              <ExternalLink className="w-4 h-4" />
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}
