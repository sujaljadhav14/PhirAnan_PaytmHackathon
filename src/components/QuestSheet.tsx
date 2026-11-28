'use client'
import React from 'react'
import { BottomSheet } from './BottomSheet'
import type { Quest, LanePin } from '@/src/lib/types'

interface QuestSheetProps {
  quest: Quest | null
  shops: LanePin[]
  onSelectShop: (code: string) => void
}

export function QuestSheet({ quest, shops, onSelectShop }: QuestSheetProps) {
  return (
    <BottomSheet className="z-30">
      {quest ? (
        <>
          <h3 className="text-teal text-xs font-bold uppercase tracking-[2px] mb-1">
            THIS WEEK&apos;S QUEST
          </h3>
          <h2 className="text-xl font-bold text-ink tracking-tight mb-2.5">
            {quest.title}
          </h2>
          <div className="w-full h-2 bg-mapBlock rounded-full overflow-hidden mb-3">
            <div
              className="h-full bg-amber rounded-full transition-all"
              style={{ width: `${Math.min(100, (quest.progress / quest.target) * 100)}%` }}
            />
          </div>
          <p className="text-[13px] leading-relaxed text-muted mb-4">
            <strong className="font-bold text-ink">Why this quest:</strong>{' '}
            {quest.reason}
          </p>
        </>
      ) : (
        <p className="text-muted text-sm mb-4">No quest this week yet.</p>
      )}

      <h3 className="text-teal text-xs font-bold uppercase tracking-[2px] mb-2">
        YOUR SHOPS
      </h3>
      <div className="grid grid-cols-3 gap-2.5">
        {shops
          .filter((s) => s.collected && s.code)
          .slice(0, 3)
          .map((s) => (
            <button
              key={s.code}
              type="button"
              onClick={() => s.code && onSelectShop(s.code)}
              className="min-h-[48px] px-2 bg-card border-2 border-warmBorder rounded-xl text-[13px] font-bold text-ink hover:bg-paper transition-colors flex items-center justify-center"
            >
              {s.name?.split(' ')[0]}
            </button>
          ))}
      </div>

      <div className="w-full text-center mt-3">
        <p className="text-[11px] text-dashedPin">Concept screen with sample data</p>
      </div>
    </BottomSheet>
  )
}
