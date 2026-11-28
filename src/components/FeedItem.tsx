'use client'
import React, { useEffect, useState } from 'react'
import type { FeedItem } from '@/src/lib/types'

// Relative time is computed only in the browser (after mount), so the server
// HTML and the first client render match (no hydration error).
function useNow(refreshMs = 30_000): number | null {
  const [now, setNow] = useState<number | null>(null)
  useEffect(() => {
    setNow(Date.now())
    const t = setInterval(() => setNow(Date.now()), refreshMs)
    return () => clearInterval(t)
  }, [refreshMs])
  return now
}

function timeAgo(isoString: string, now: number | null): string {
  if (now === null) return ''
  const diff = Math.floor((now - new Date(isoString).getTime()) / 1000)
  if (diff < 60) return 'just now'
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  return `${Math.floor(diff / 86400)}d ago`
}

interface FeedItemRowProps {
  item: FeedItem
  isFirst?: boolean
}

export function FeedItemRow({ item, isFirst = false }: FeedItemRowProps) {
  const now = useNow()
  const isNew = item.visitNumber === 1
  return (
    <div
      className={`rounded-[14px] p-[14px] flex items-center justify-between border-2 border-warmBorder animate-fade-in ${
        isFirst ? 'bg-amber/[0.09]' : 'bg-card'
      }`}
      style={{ boxShadow: '2px 2px 0px rgba(16, 26, 43, 0.04)' }}
    >
      <div className="flex items-center gap-3">
        <div
          className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
            isNew ? 'bg-warmBorder/40 border border-warmBorder' : 'bg-amber border border-ink'
          }`}
          style={{ borderWidth: '1.5px' }}
        >
          {isNew ? (
            // Person add icon
            <svg className="w-4 h-4 text-ink" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
            </svg>
          ) : (
            // Cup icon
            <svg className="w-4 h-4 text-ink" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8h1a4 4 0 010 8h-1M3 8h14v9a4 4 0 01-4 4H7a4 4 0 01-4-4V8zM6 1v3M10 1v3M14 1v3" />
            </svg>
          )}
        </div>
        <div>
          <span className={`text-[15px] leading-[20px] font-bold text-ink`}>
            {item.customerLabel}
            {item.visitNumber > 1 ? ` · ${item.visitNumber}${ordinal(item.visitNumber)} visit` : ' · 1st visit'}
            {' · '}
            {isFirst ? <span className="text-teal">just now</span> : timeAgo(item.at, now)}
          </span>
          {item.fromShop && (
            <p className="text-xs text-muted mt-0.5">via {item.fromShop}</p>
          )}
        </div>
      </div>
      {item.isSample && (
        <span className="text-[10px] font-medium text-muted border border-warmBorder rounded px-1.5 py-0.5 ml-2 shrink-0">
          sample
        </span>
      )}
    </div>
  )
}

function ordinal(n: number): string {
  if (n % 100 >= 11 && n % 100 <= 13) return 'th'
  switch (n % 10) {
    case 1: return 'st'
    case 2: return 'nd'
    case 3: return 'rd'
    default: return 'th'
  }
}
