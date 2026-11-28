'use client'
import React from 'react'
import {
  Coffee,
  Croissant,
  Compass,
  CheckCircle2,
  Circle,
  Sparkles,
  Calendar,
  ChevronRight,
  CloudRain,
} from 'lucide-react'
import type { QuestShopNode } from './QuestMap'

interface QuestPanelProps {
  shops: QuestShopNode[]
  collectedCount: number
  totalCount: number
  weatherSummary: string | null
  selectedId: string | null
  onSelectShop: (shop: QuestShopNode) => void
  onExploreNext: () => void
}

export function QuestPanel({
  shops,
  collectedCount,
  totalCount,
  weatherSummary,
  selectedId,
  onSelectShop,
  onExploreNext,
}: QuestPanelProps) {
  const questTarget = 4
  const questProgress = Math.min(collectedCount, questTarget)
  const questPct = Math.round((questProgress / questTarget) * 100)
  const collectedShops = shops.filter((s) => s.collected)
  const hasNextUndiscovered = shops.some((s) => !s.collected)

  const milestones = [
    { label: 'Discover your first shop', done: collectedCount >= 1 },
    { label: 'Explore three different merchants', done: collectedCount >= 3 },
    { label: 'Complete your neighbourhood collection', done: collectedCount >= totalCount },
  ]

  const badges = [
    {
      name: 'Chai Explorer',
      subtitle: 'Tea & snacks',
      unlocked: collectedCount >= 1,
      icon: Coffee,
    },
    {
      name: 'Bakery Hunter',
      subtitle: 'Local bakery',
      unlocked: collectedCount >= 3,
      icon: Croissant,
    },
    {
      name: 'Neighbourhood Explorer',
      subtitle: '4+ lane shops',
      unlocked: collectedCount >= 4,
      icon: Compass,
    },
  ]

  return (
    <div className="flex flex-col gap-6">
      {/* 1. THIS WEEK'S QUEST */}
      <section className="bg-alex-surface-lowest rounded-2xl p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="font-publicSans text-[11px] font-semibold tracking-[0.18em] uppercase text-alex-gold">
            THIS WEEK&apos;S QUEST
          </span>
          <span className="inline-flex items-center gap-1 font-publicSans text-[10px] font-medium tracking-[0.08em] uppercase text-alex-muted">
            <Calendar className="w-3 h-3" />
            Weekly refresh
          </span>
        </div>

        <h1 className="font-serif text-2xl sm:text-[26px] sm:leading-[32px] font-semibold text-alex-ink tracking-tight mb-1.5">
          {questProgress >= questTarget
            ? 'Weekly quest complete.'
            : 'One more shop. One more discovery.'}
        </h1>
        <p className="font-inter text-sm text-alex-muted mb-5">
          Explore Marol Lane and discover another local favourite.
        </p>

        {/* Progress Bar */}
        <div className="mb-4">
          <div className="flex items-center justify-between text-xs font-inter mb-2">
            <span className="font-semibold text-alex-ink">
              {questProgress} / {questTarget} shops discovered
            </span>
            <span className="font-publicSans text-[11px] font-semibold text-[#094CB2]">
              {questPct}%
            </span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-alex-surface-high overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#094CB2] to-[#063580] transition-all duration-500 ease-out"
              style={{ width: `${questPct}%` }}
            />
          </div>
        </div>

        {/* Why this quest? */}
        <div className="rounded-xl bg-alex-surface-low p-4">
          <p className="font-publicSans text-[10px] font-semibold tracking-[0.16em] uppercase text-[#094CB2] mb-1">
            WHY THIS QUEST?
          </p>
          <p className="font-inter text-[13px] leading-relaxed text-alex-ink">
            Discover another participating local business this week to complete your neighbourhood
            challenge.
          </p>
          {weatherSummary && (
            <p className="font-inter text-xs text-alex-muted mt-2 flex items-start gap-1.5">
              <CloudRain className="w-3.5 h-3.5 text-[#094CB2] shrink-0 mt-0.5" />
              <span>
                Contextual suggestion: {weatherSummary} (sample data) — a warm indoor stop may be
                timely, not a guarantee.
              </span>
            </p>
          )}
        </div>
      </section>

      {/* 2. YOUR COLLECTED SHOPS */}
      <section className="bg-alex-surface-lowest rounded-2xl p-5 sm:p-6">
        <div className="flex items-center justify-between mb-3">
          <span className="font-publicSans text-[11px] font-semibold tracking-[0.18em] uppercase text-alex-muted">
            YOUR COLLECTED SHOPS
          </span>
          <span className="font-inter text-xs font-medium text-alex-muted">
            {collectedShops.length} discovered
          </span>
        </div>

        <div className="flex flex-col gap-2">
          {collectedShops.map((shop) => {
            const isSelected = shop.id === selectedId
            return (
              <button
                key={shop.id}
                type="button"
                onClick={() => onSelectShop(shop)}
                className={`w-full rounded-xl p-3.5 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer min-h-[52px] ${
                  isSelected ? 'bg-[#094CB2]/8' : 'bg-alex-surface-low hover:bg-alex-surface-high'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-[#F2A33A] text-alex-ink flex items-center justify-center font-inter font-bold text-sm shrink-0">
                    {shop.name[0]}
                  </div>
                  <div className="min-w-0">
                    <p className="font-inter text-sm font-semibold text-alex-ink truncate">
                      {shop.name}
                    </p>
                    <p className="font-inter text-xs text-alex-muted">
                      {shop.category} · {shop.distanceM} m
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-publicSans text-[10px] font-semibold tracking-[0.08em] uppercase px-2 py-1 rounded bg-alex-gold-soft text-alex-gold">
                    Collected
                  </span>
                  <ChevronRight className="w-4 h-4 text-alex-muted" />
                </div>
              </button>
            )
          })}
        </div>
      </section>

      {/* 3. NEXT DISCOVERY */}
      {hasNextUndiscovered && (
        <section className="bg-alex-surface-high rounded-2xl p-5 sm:p-6">
          <span className="font-publicSans text-[11px] font-semibold tracking-[0.18em] uppercase text-[#094CB2] block mb-1.5">
            YOUR NEXT DISCOVERY
          </span>
          <h2 className="font-serif text-lg font-semibold text-alex-ink mb-1">
            Find a new bakery near Marol Lane.
          </h2>
          <p className="font-inter text-xs text-alex-muted mb-4">
            Sample lane opportunity — tap below to inspect an undiscovered shop marker on the map.
          </p>
          <button
            type="button"
            onClick={onExploreNext}
            className="w-full py-3.5 px-5 rounded-lg font-inter text-sm font-semibold text-white bg-gradient-to-br from-[#094CB2] to-[#063580] hover:opacity-95 transition-opacity min-h-[48px] cursor-pointer"
          >
            Explore nearby shops
          </button>
        </section>
      )}

      {/* 4. COLLECTION PROGRESS, MILESTONES & ACHIEVEMENT BADGES */}
      <section className="bg-alex-surface-lowest rounded-2xl p-5 sm:p-6">
        <div className="flex items-center justify-between mb-1">
          <span className="font-publicSans text-[11px] font-semibold tracking-[0.18em] uppercase text-alex-gold">
            MAROL LANE COLLECTION
          </span>
          <span className="font-inter text-xs font-semibold text-alex-ink">
            {collectedCount} of {totalCount}
          </span>
        </div>
        <p className="font-inter text-xs text-alex-muted mb-4">
          {collectedCount} of {totalCount} shops discovered. New quests are introduced weekly.
        </p>

        {/* Milestones */}
        <div className="flex flex-col gap-2.5 mb-5">
          {milestones.map((m) => (
            <div key={m.label} className="flex items-center gap-2.5">
              {m.done ? (
                <CheckCircle2 className="w-4 h-4 text-[#094CB2] shrink-0" />
              ) : (
                <Circle className="w-4 h-4 text-alex-muted/50 shrink-0" />
              )}
              <span
                className={`font-inter text-xs ${
                  m.done ? 'font-medium text-alex-ink' : 'text-alex-muted'
                }`}
              >
                {m.label}
              </span>
            </div>
          ))}
        </div>

        {/* Achievement Badges */}
        <span className="font-publicSans text-[10px] font-semibold tracking-[0.16em] uppercase text-alex-muted block mb-2.5">
          ACHIEVEMENT BADGES
        </span>
        <div className="grid grid-cols-3 gap-2">
          {badges.map((b) => {
            const Icon = b.icon
            return (
              <div
                key={b.name}
                className={`rounded-xl p-3 flex flex-col items-center text-center ${
                  b.unlocked ? 'bg-alex-gold-soft/70' : 'bg-alex-surface-low opacity-60'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center mb-1.5 ${
                    b.unlocked
                      ? 'bg-alex-surface-lowest text-alex-gold'
                      : 'bg-alex-surface-high text-alex-muted'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <p className="font-inter text-[11px] font-semibold text-alex-ink leading-tight">
                  {b.name}
                </p>
                <p className="font-inter text-[10px] text-alex-muted mt-0.5">
                  {b.unlocked ? 'Unlocked' : b.subtitle}
                </p>
              </div>
            )
          })}
        </div>

        <p className="font-inter text-[11px] text-alex-muted mt-4 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-alex-gold shrink-0" />
          <span>Badges and quest counts shown here use sample fixture data.</span>
        </p>
      </section>
    </div>
  )
}
