'use client'
import React, { useState } from 'react'
import Link from 'next/link'
import {
  ArrowLeft,
  Coffee,
  Croissant,
  Citrus,
  Store,
  CheckCircle2,
  Navigation,
  Sparkles,
  Calendar,
  Award,
  Lock,
  X,
} from 'lucide-react'
import type { ShopCard, Category } from '@/src/lib/types'
import { ShopVisualMap } from './ShopVisualMap'

interface ShopDetailViewProps {
  initialCard: ShopCard
}

function CategoryIcon({ category, className }: { category: Category; className?: string }) {
  switch (category) {
    case 'tea':
    case 'cafe':
      return <Coffee className={className} strokeWidth={1.8} />
    case 'bakery':
      return <Croissant className={className} strokeWidth={1.8} />
    case 'juice':
      return <Citrus className={className} strokeWidth={1.8} />
    default:
      return <Store className={className} strokeWidth={1.8} />
  }
}

function formatRecency(iso: string): string {
  const hrs = Math.max(1, Math.floor((Date.now() - new Date(iso).getTime()) / (1000 * 60 * 60)))
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  return `${days}d ago`
}

export function ShopDetailView({ initialCard }: ShopDetailViewProps) {
  const [card, setCard] = useState<ShopCard>(initialCard)
  const [simulating, setSimulating] = useState(false)
  const [justStamped, setJustStamped] = useState(false)
  const [showCollectibleModal, setShowCollectibleModal] = useState(false)

  const target = card.shop.rewardAfter || 5
  const progressCount = Math.min(card.visits, target)
  const progressPct = Math.min(100, Math.round((progressCount / target) * 100))
  const remaining = Math.max(0, target - card.visits)

  const handleSimulatePaytmVisit = async () => {
    setSimulating(true)
    await new Promise((r) => setTimeout(r, 700))
    setCard((prev) => ({
      ...prev,
      collected: true,
      visits: prev.visits + 1,
      lastVisitDays: 0,
    }))
    setSimulating(false)
    setJustStamped(true)
    setTimeout(() => setJustStamped(false), 3000)
  }

  return (
    <div className="min-h-screen bg-[#F7F4EC] text-[#101A2B] font-inter">
      {/* Compact Top Bar */}
      <header className="sticky top-0 z-30 bg-[#FCFAF5]/85 backdrop-blur-[20px]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
          <Link
            href="/lane"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#101A2B] hover:text-[#094CB2] transition-colors min-h-[44px]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to {card.shop.lane.name}</span>
          </Link>

          <span className="font-publicSans text-[10px] font-semibold tracking-[0.14em] uppercase text-[#4B5566] px-2.5 py-1 rounded-md bg-[#F4F1EA]">
            Sample fixture data
          </span>
        </div>
      </header>

      {/* Main Two-Column Editorial Layout (Desktop 55-60% visual, 40-45% details) */}
      <main className="max-w-[1320px] mx-auto lg:px-8 lg:py-8">
        <div className="flex flex-col lg:grid lg:grid-cols-12 lg:gap-10 items-start">
          {/* LEFT SECTION: SHOP VISUAL (58% on desktop, compact top visual on mobile) */}
          <section
            className="w-full h-[34vh] min-h-[250px] lg:h-[calc(100vh-120px)] lg:sticky lg:top-20 lg:col-span-7"
            aria-label="Shop location preview"
          >
            <ShopVisualMap
              shopName={card.shop.name}
              category={card.shop.category}
              categoryLabel={card.categoryLabel}
              laneName={card.shop.lane.name}
              distanceM={card.distanceM}
              collected={card.collected}
            />
          </section>

          {/* RIGHT SECTION: SHOP DETAILS (42% on desktop, bottom-sheet style on mobile) */}
          <section
            className="relative z-20 -mt-5 lg:mt-0 w-full bg-[#F7F4EC] rounded-t-[28px] lg:rounded-none px-5 pt-6 pb-12 sm:px-8 lg:px-0 lg:py-0 lg:col-span-5 flex flex-col gap-6"
            aria-label="Merchant details"
          >
            {/* Mobile pull handle */}
            <div className="w-10 h-1 rounded-full bg-[#DAD3C2] mx-auto -mt-2 mb-1 lg:hidden" />

            {/* 1. SHOP IDENTITY */}
            <div className="bg-[#FCFAF5] rounded-2xl p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-[#F4F1EA] text-[#136B5E] flex items-center justify-center shrink-0">
                    <CategoryIcon category={card.shop.category} className="w-7 h-7" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="font-publicSans text-[10px] font-semibold tracking-[0.16em] uppercase text-[#136B5E]">
                        PARTICIPATING MERCHANT
                      </span>
                      {card.collected && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#F3EED9] text-[#6D5E00] font-publicSans text-[10px] font-semibold uppercase tracking-wider">
                          <CheckCircle2 className="w-3 h-3" />
                          Discovered
                        </span>
                      )}
                    </div>
                    <h1 className="font-serif text-2xl sm:text-[28px] sm:leading-[34px] font-semibold text-[#101A2B] tracking-tight">
                      {card.shop.name}
                    </h1>
                    <p className="font-inter text-sm text-[#4B5566] mt-1">
                      {card.categoryLabel}
                    </p>
                    <p className="font-inter text-xs font-medium text-[#101A2B] mt-1.5">
                      {card.shop.lane.name} · {card.distanceM} m away
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* 2. YOUR SHOP JOURNEY (Visit History & Collectible Progress) */}
            <div className="bg-[#FCFAF5] rounded-2xl p-6">
              <div className="flex items-center justify-between mb-3">
                <span className="font-publicSans text-[11px] font-semibold tracking-[0.18em] uppercase text-[#6D5E00]">
                  YOUR SHOP JOURNEY
                </span>
                <span className="font-inter text-xs font-medium text-[#4B5566]">
                  Last visit:{' '}
                  {card.lastVisitDays === 0
                    ? 'Today'
                    : card.lastVisitDays === 1
                    ? '1 day ago'
                    : `${card.lastVisitDays} days ago`}
                </span>
              </div>

              <div className="flex items-baseline justify-between mb-3">
                <div>
                  <span className="font-serif text-3xl font-semibold text-[#101A2B]">
                    {card.visits}
                  </span>
                  <span className="font-inter text-sm text-[#4B5566] ml-1.5">
                    visit{card.visits !== 1 ? 's' : ''}
                  </span>
                </div>
                <span className="font-inter text-xs font-semibold text-[#094CB2]">
                  {progressCount} / {target} visits
                </span>
              </div>

              {/* Refined Progress Bar */}
              <div className="w-full h-2 rounded-full bg-[#EAE6DC] overflow-hidden mb-4">
                <div
                  className="h-full rounded-full bg-[#F2A33A] transition-all duration-500 ease-out"
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              {/* Stamp Cavities */}
              <div className="flex items-center gap-2.5 mb-3" aria-label="Stamp progress">
                {Array.from({ length: target }).map((_, idx) => {
                  const filled = idx < progressCount
                  return (
                    <div
                      key={idx}
                      className={`w-9 h-9 rounded-full flex items-center justify-center transition-transform duration-300 ${
                        filled
                          ? 'bg-[#F2A33A] text-[#101A2B]'
                          : 'bg-[#F7F4EC] border border-dashed border-[#8793A6] text-[#8793A6]'
                      } ${justStamped && idx === progressCount - 1 ? 'scale-110' : ''}`}
                    >
                      {filled ? (
                        <CategoryIcon category={card.shop.category} className="w-4 h-4" />
                      ) : (
                        <span className="text-xs font-semibold">{idx + 1}</span>
                      )}
                    </div>
                  )
                })}
              </div>

              <p className="font-inter text-xs text-[#4B5566] leading-relaxed">
                {remaining > 0
                  ? `${remaining} more eligible visit${remaining !== 1 ? 's' : ''} to reach the merchant's configured milestone (${card.shop.rewardText}).`
                  : `Milestone reached (${card.shop.rewardText}). Subject to merchant verification at the counter.`}
              </p>
            </div>

            {/* 3. A NOTE FROM THE SHOP (Latest Message) */}
            {card.latestMessage && (
              <div className="bg-[#FCFAF5] rounded-2xl p-6">
                <div className="flex items-center justify-between mb-3">
                  <span className="font-publicSans text-[11px] font-semibold tracking-[0.18em] uppercase text-[#136B5E]">
                    A NOTE FROM THE SHOP
                  </span>
                  <span className="font-inter text-xs text-[#4B5566]">
                    Merchant update · {formatRecency(card.latestMessage.at)}
                  </span>
                </div>

                {/* Speech-bubble treatment */}
                <div className="relative bg-[#F7F4EC] rounded-2xl rounded-tl-sm p-4 mb-2.5">
                  <p className="font-serif text-base sm:text-[17px] leading-relaxed text-[#101A2B]">
                    &ldquo;{card.latestMessage.text}&rdquo;
                  </p>
                </div>

                {card.latestMessage.englishGloss &&
                  card.latestMessage.englishGloss !== card.latestMessage.text && (
                    <p className="font-inter text-xs text-[#4B5566] leading-relaxed pl-1">
                      In English: {card.latestMessage.englishGloss}
                    </p>
                  )}
              </div>
            )}

            {/* 4. FROM THE SHOP (Optional Merchant Campaign — hidden if null) */}
            {card.campaign && (
              <div className="bg-[#FCFAF5] rounded-2xl p-6">
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span className="font-publicSans text-[11px] font-semibold tracking-[0.18em] uppercase text-[#6D5E00]">
                    FROM THE SHOP
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#F3EED9] text-[#6D5E00] font-publicSans text-[10px] font-semibold uppercase tracking-wider">
                    <Calendar className="w-3 h-3" />
                    Active campaign
                  </span>
                </div>

                <h2 className="font-serif text-xl font-semibold text-[#101A2B] mb-1.5">
                  {card.campaign.name}
                </h2>
                <p className="font-inter text-sm text-[#4B5566] leading-relaxed mb-3">
                  {card.campaign.description}
                </p>

                <div className="rounded-xl bg-[#F7F4EC] p-3.5 flex flex-col gap-1.5 text-xs font-inter">
                  <p className="text-[#101A2B]">
                    <span className="font-semibold">Validity:</span> {card.campaign.validity}
                  </p>
                  <p className="text-[#101A2B]">
                    <span className="font-semibold">Configured benefit:</span>{' '}
                    {card.campaign.benefit}
                  </p>
                  <p className="text-[#4B5566]">{card.campaign.eligibility}</p>
                </div>
              </div>
            )}

            {/* 5. YOUR LOCAL COLLECTION (Collectible Badge + Demo Payment Event) */}
            <div className="bg-[#FCFAF5] rounded-2xl p-6">
              <div className="flex items-center justify-between mb-3">
                <span className="font-publicSans text-[11px] font-semibold tracking-[0.18em] uppercase text-[#094CB2]">
                  YOUR LOCAL COLLECTION
                </span>
                <span className="font-publicSans text-[10px] font-semibold tracking-[0.1em] uppercase text-[#4B5566]">
                  {card.shop.lane.name} Quest
                </span>
              </div>

              <button
                type="button"
                onClick={() => setShowCollectibleModal(true)}
                className="w-full rounded-xl bg-[#F4F1EA] hover:bg-[#EAE6DC] transition-colors p-4 flex items-center gap-4 text-left cursor-pointer mb-4"
              >
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${
                    card.collected ? 'bg-[#F2A33A] text-[#101A2B]' : 'bg-[#FCFAF5] text-[#6D5E00]'
                  }`}
                >
                  <Award className="w-6 h-6" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-inter text-sm font-semibold text-[#101A2B]">
                    {card.collectible.badgeName}
                  </p>
                  <p className="font-inter text-xs text-[#4B5566] mt-0.5 leading-snug">
                    {card.collected ? card.collectible.unlockedText : card.collectible.lockedText}
                  </p>
                </div>
              </button>

              {/* Clearly labelled prototype simulation */}
              <button
                type="button"
                onClick={handleSimulatePaytmVisit}
                disabled={simulating}
                className="w-full py-3 px-4 rounded-lg bg-[#EAE6DC] hover:bg-[#DDD8CC] text-[#094CB2] font-inter text-xs font-semibold transition-colors min-h-[44px] cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>
                  {simulating
                    ? 'Simulating eligible Paytm transaction…'
                    : 'Demo: Simulate verified eligible Paytm visit'}
                </span>
              </button>
              <p className="font-inter text-[11px] text-[#4B5566] mt-2 flex items-start gap-1.5 leading-snug">
                <Lock className="w-3 h-3 shrink-0 mt-0.5" />
                <span>
                  Prototype simulation only. In production, stamps unlock only after a verified
                  eligible Paytm transaction.
                </span>
              </p>
            </div>

            {/* 6. ACTION BUTTONS */}
            <div className="flex flex-col gap-3">
              {/* Primary CTA: Message on WhatsApp */}
              {card.whatsappUrl ? (
                <a
                  href={card.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full h-14 rounded-xl bg-gradient-to-br from-[#094CB2] to-[#063580] text-white font-inter font-semibold text-sm flex items-center justify-center gap-2.5 hover:opacity-95 active:translate-y-[1px] transition-all"
                >
                  {/* WhatsApp SVG */}
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.469 3.484 1.344 5l-1.406 5.156 5.281-1.375c1.469.797 3.109 1.219 4.75 1.219 5.516 0 9.969-4.453 9.969-9.969S17.547 2 12.031 2zm5.813 14.125c-.25.703-1.438 1.344-2 1.422-.516.078-1.172.109-1.891-.125-.438-.141-1-.328-1.719-.641-3.016-1.297-4.984-4.328-5.141-4.531-.141-.203-1.234-1.641-1.234-3.125s.781-2.219 1.063-2.516c.266-.297.594-.375.797-.375.203 0 .391.016.563.016.188 0 .438-.063.688.531.25.609.859 2.094.938 2.25.078.156.125.344.016.547-.094.203-.156.328-.313.5-.156.172-.328.391-.469.531-.156.156-.313.328-.141.641.188.313.813 1.344 1.75 2.172 1.203 1.078 2.219 1.406 2.531 1.563.313.156.5.125.688-.078.188-.219.797-.922 1.016-1.234.203-.313.422-.266.703-.156.281.094 1.797.844 2.109 1 .313.156.516.234.594.359.078.125.078.734-.172 1.438z" />
                  </svg>
                  <span>Message on WhatsApp</span>
                </a>
              ) : (
                <div className="w-full h-14 rounded-xl bg-[#EAE6DC] text-[#4B5566] font-inter font-medium text-sm flex items-center justify-center">
                  WhatsApp contact unavailable
                </div>
              )}

              {/* Secondary CTA: Get directions */}
              {card.directionsUrl ? (
                <a
                  href={card.directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full h-14 rounded-xl bg-[#EAE6DC] hover:bg-[#DDD8CC] text-[#094CB2] font-inter font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
                >
                  <Navigation className="w-4 h-4" />
                  <span>Get directions</span>
                </a>
              ) : (
                <div className="w-full h-14 rounded-xl bg-[#EAE6DC]/60 text-[#4B5566] font-inter font-medium text-sm flex items-center justify-center">
                  Directions unavailable
                </div>
              )}

              {/* Tertiary Action: Stop messages */}
              {card.canStopMessages && (
                <Link
                  href="/x/mock-token"
                  className="text-center text-xs font-inter text-[#4B5566] hover:text-[#101A2B] hover:underline underline-offset-4 py-2.5 min-h-[44px] flex items-center justify-center"
                >
                  Stop messages from this shop
                </Link>
              )}
            </div>
          </section>
        </div>
      </main>

      {/* Collectible Detail Modal */}
      {showCollectibleModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#101A2B]/30 backdrop-blur-[2px] p-4"
          onClick={() => setShowCollectibleModal(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Collectible badge detail"
        >
          <div
            className="w-full max-w-sm bg-[#FCFAF5] rounded-2xl p-6 text-center relative"
            style={{ boxShadow: '0 24px 48px rgba(16, 26, 43, 0.16)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowCollectibleModal(false)}
              className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#F4F1EA] flex items-center justify-center text-[#101A2B]"
              aria-label="Close collectible detail"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-16 h-16 rounded-full bg-[#F2A33A] text-[#101A2B] flex items-center justify-center mx-auto mb-4">
              <CategoryIcon category={card.shop.category} className="w-8 h-8" />
            </div>

            <span className="font-publicSans text-[10px] font-semibold tracking-[0.18em] uppercase text-[#6D5E00] block mb-1">
              NEIGHBOURHOOD COLLECTIBLE
            </span>
            <h3 className="font-serif text-xl font-semibold text-[#101A2B] mb-2">
              {card.collectible.badgeName}
            </h3>
            <p className="font-inter text-sm text-[#4B5566] leading-relaxed mb-4">
              {card.collected ? card.collectible.unlockedText : card.collectible.lockedText}
            </p>
            <p className="font-inter text-xs text-[#4B5566] bg-[#F4F1EA] rounded-xl p-3">
              Collected stamps at this shop: <strong className="text-[#101A2B]">{card.visits}</strong>
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
