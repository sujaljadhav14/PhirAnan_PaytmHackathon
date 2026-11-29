import React from 'react'
import { Check, Gift } from 'lucide-react'

interface StampCardProps {
  /** Stamps collected toward the current reward (1..target; target means the reward is earned). */
  progress: number
  /** Stamps needed for the reward (the shop's reward_after). */
  target: number
  rewardText: string
  /** Highlight the newest stamp (just collected). */
  justStamped?: boolean
}

// The customer's loyalty card at one shop: one circle per stamp up to the reward.
// Filled circles are stamps collected; the last circle is the reward itself.
export function StampCard({ progress, target, rewardText, justStamped = false }: StampCardProps) {
  const done = Math.max(0, Math.min(progress, target))
  const more = target - done
  const earned = done >= target && target > 0
  return (
    <div
      className="w-full bg-card border-2 border-warmBorder rounded-card p-4"
      style={{ boxShadow: '4px 4px 0px rgba(16, 26, 43, 0.06)' }}
      role="group"
      aria-label={`${done} of ${target} stamps collected`}
    >
      <div className="flex items-center justify-between mb-3">
        <span className="text-teal text-xs font-bold uppercase tracking-[2px]">Your stamps</span>
        <span className="text-ink text-sm font-bold">
          {done} of {target}
        </span>
      </div>
      <div className="flex flex-wrap gap-2.5">
        {Array.from({ length: target }).map((_, k) => {
          const filled = k < done
          const isReward = k === target - 1
          const isNewest = justStamped && k === done - 1
          return (
            <span
              key={k}
              className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 transition-transform ${
                filled
                  ? `bg-amber border-2 border-ink text-ink ${isNewest ? 'scale-110 -rotate-6' : ''}`
                  : 'bg-paper border-2 border-dashed border-dashedPin text-dashedPin'
              }`}
              aria-hidden="true"
            >
              {isReward ? (
                <Gift className="w-5 h-5" strokeWidth={2.2} />
              ) : filled ? (
                <Check className="w-5 h-5" strokeWidth={3} />
              ) : (
                <span className="text-sm font-bold">{k + 1}</span>
              )}
            </span>
          )
        })}
      </div>
      <p className={`text-sm mt-3 ${earned ? 'text-teal font-bold' : 'text-muted'}`}>
        {earned
          ? `Reward earned: ${rewardText}. Show this screen at the counter.`
          : `${more} more stamp${more === 1 ? '' : 's'} for ${rewardText}`}
      </p>
    </div>
  )
}
