'use client'
import React from 'react'
import { Store } from 'lucide-react'

interface StampBadgeProps {
  tilted?: boolean
  size?: 'md' | 'lg'
}

export function StampBadge({ tilted = true, size = 'lg' }: StampBadgeProps) {
  const outer = size === 'lg' ? 'w-28 h-28' : 'w-20 h-20'
  const inner = size === 'lg' ? 'w-20 h-20' : 'w-14 h-14'
  const icon = size === 'lg' ? 'w-9 h-9' : 'w-6 h-6'

  return (
    <div
      className={`${outer} rounded-full border-2 border-dashed border-teal flex items-center justify-center`}
      style={tilted ? { transform: 'rotate(-6deg)' } : undefined}
      aria-label="Stamp collected"
    >
      <div className={`${inner} rounded-full bg-amber border-2 border-ink flex items-center justify-center`}>
        <Store className={`${icon} text-ink`} strokeWidth={2} />
      </div>
    </div>
  )
}
