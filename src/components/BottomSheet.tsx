'use client'
import React from 'react'

interface BottomSheetProps {
  children: React.ReactNode
  className?: string
}

export function BottomSheet({ children, className = '' }: BottomSheetProps) {
  return (
    <section
      className={`bg-card rounded-t-sheet px-6 pt-3.5 pb-4 flex flex-col ${className}`}
      style={{ boxShadow: '0px -8px 24px rgba(16, 26, 43, 0.06), 0px -1px 0px #DAD3C2' }}
    >
      {/* Handle bar */}
      <div className="w-9 h-1 bg-handle rounded-full mx-auto mb-4" aria-hidden="true" />
      {children}
    </section>
  )
}
