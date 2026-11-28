'use client'
import React, { useState } from 'react'
import type { Proposal } from '@/src/lib/types'

interface ProposalCardProps {
  proposal: Proposal
  onSend: (id: number) => void
  onSkip: (id: number) => void
}

const KIND_LABELS: Record<string, string> = {
  winback: 'Win back',
  slow_hour: 'Slow hour',
  neighbour: 'Neighbour',
  special: "Today's special",
}

export function ProposalCard({ proposal, onSend, onSkip }: ProposalCardProps) {
  const [copied, setCopied] = useState(false)
  const [dismissed, setDismissed] = useState(false)

  if (dismissed) return null

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(proposal.messageText)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // fallback: ignore
    }
  }

  const initial = proposal.customerLabel.trim()[0]?.toUpperCase() ?? '?'

  return (
    <div
      className="w-full bg-card rounded-[18px] p-4 border-2 border-warmBorder relative"
      style={{ boxShadow: '4px 4px 0px rgba(16, 26, 43, 0.12)' }}
    >
      {/* Header: avatar + name + kind + send window */}
      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-full bg-amber border-2 border-ink flex items-center justify-center font-bold text-ink text-[15px] shrink-0">
            {initial}
          </div>
          <div className="flex items-center space-x-2">
            <span className="font-bold text-[17px] text-ink leading-none">{proposal.customerLabel}</span>
            <span className="bg-amber text-ink rounded-[10px] px-2 py-0.5 text-[12px] font-bold border border-ink leading-none inline-block">
              {KIND_LABELS[proposal.kind] ?? proposal.kind}
            </span>
          </div>
        </div>
        <div className="text-[13px] text-muted font-medium shrink-0">{proposal.sendWindow}</div>
      </div>

      {/* Reason */}
      <div className="text-[13px] text-muted mb-2.5">
        Why: {proposal.reason}
      </div>

      {/* Message bubble */}
      <div className="w-full bg-white rounded-[12px] p-3 border border-warmBorder mb-1" style={{ boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
        <p className="text-[14px] text-ink font-medium leading-snug">{proposal.messageText}</p>
      </div>

      {/* English gloss */}
      {proposal.messageLang !== 'en' && (
        <p className="text-[13px] text-muted leading-tight mb-3">
          In English: {proposal.englishGloss}
        </p>
      )}

      {/* Neighbour note */}
      {proposal.neighbour && (
        <p className="text-[12px] text-teal font-medium mb-2">
          Suggests the neighbour {proposal.neighbour.name} · {proposal.neighbour.distanceM} m away
        </p>
      )}

      {/* Action buttons */}
      <div className="flex items-center space-x-2 mb-1.5">
        <button
          onClick={() => onSend(proposal.id)}
          className="flex-1 h-11 rounded-[12px] bg-ink text-card font-bold text-[13px] flex items-center justify-center space-x-1.5 active:translate-x-[1px] active:translate-y-[1px] cursor-pointer"
          style={{ boxShadow: '2px 2px 0px rgba(16, 26, 43, 0.12)' }}
        >
          <svg className="w-4 h-4 text-amber" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
          </svg>
          <span>{proposal.status === 'opened' ? 'Opened · open again' : 'Send on WhatsApp'}</span>
        </button>
        {proposal.status !== 'opened' && <button
          onClick={() => { onSkip(proposal.id); setDismissed(true) }}
          className="h-11 px-4 rounded-[12px] bg-card border-2 border-ink text-ink font-bold text-[13px] active:translate-x-[1px] active:translate-y-[1px] cursor-pointer"
        >
          Skip
        </button>}
      </div>

      {/* Copy fallback */}
      <div className="flex justify-end">
        <button
          onClick={handleCopy}
          className="text-[12px] text-muted underline cursor-pointer hover:text-ink transition-colors"
        >
          {copied ? 'Copied!' : 'Copy message'}
        </button>
      </div>
    </div>
  )
}
