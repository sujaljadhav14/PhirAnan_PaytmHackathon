'use client'
import React from 'react'

interface PinProps {
  collected: boolean
  name?: string
  onClick?: () => void
  size?: 'md' | 'lg'
}

export function Pin({ collected, name, onClick, size = 'md' }: PinProps) {
  if (!collected) {
    return (
      <div
        className="w-9 h-9 rounded-full bg-card border-2 border-dashed border-dashedPin flex items-center justify-center shadow-sm"
        aria-label="Uncollected shop"
      >
        <span className="text-sm font-bold text-dashedPin">?</span>
      </div>
    )
  }

  const initial = name?.trim()[0]?.toUpperCase() ?? '?'
  const dim = size === 'lg' ? 'w-[50px] h-[50px] text-xl' : 'w-11 h-11 text-lg'

  return (
    <button
      type="button"
      onClick={onClick}
      className="flex flex-col items-center cursor-pointer focus:outline-none"
      aria-label={name ?? 'Collected shop'}
    >
      <div
        className={`${dim} rounded-full bg-amber border-[3px] border-paper flex items-center justify-center shadow-pin`}
      >
        <span className="text-ink font-bold leading-none">{initial}</span>
      </div>
      {name && (
        <div className="mt-1 px-2.5 py-0.5 bg-card rounded-full shadow-sm text-center">
          <span className="text-[11px] font-bold text-ink whitespace-nowrap">{name}</span>
        </div>
      )}
    </button>
  )
}
