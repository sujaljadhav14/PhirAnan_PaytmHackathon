'use client'

interface EmptyStateProps {
  title: string
  description?: string
  action?: React.ReactNode
}

import React from 'react'

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center px-6">
      <div className="w-16 h-16 rounded-full bg-paper border-2 border-dashed border-warmBorder flex items-center justify-center mb-4">
        <svg className="w-7 h-7 text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="9" strokeWidth="2" />
          <path d="M12 7v5l3 3" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </div>
      <h3 className="text-ink font-bold text-lg mb-1">{title}</h3>
      {description && <p className="text-muted text-sm leading-relaxed mb-4">{description}</p>}
      {action}
    </div>
  )
}

interface ErrorStateProps {
  title?: string
  description?: string
  onRetry?: () => void
}

export function ErrorState({ title = 'Something went wrong', description, onRetry }: ErrorStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center px-6">
      <div className="w-16 h-16 rounded-full bg-red-50 border-2 border-danger flex items-center justify-center mb-4">
        <svg className="w-7 h-7 text-danger" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="9" strokeWidth="2" />
          <path d="M12 8v4M12 16h.01" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </div>
      <h3 className="text-ink font-bold text-lg mb-1">{title}</h3>
      {description && <p className="text-muted text-sm leading-relaxed mb-4">{description}</p>}
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-2 px-6 h-11 bg-ink text-card font-bold text-sm rounded-btn active:translate-y-0.5 transition-transform"
        >
          Try again
        </button>
      )}
    </div>
  )
}

export function LoadingSkeleton({ lines = 3 }: { lines?: number }) {
  return (
    <div className="flex flex-col gap-3 p-4 animate-pulse">
      {Array.from({ length: lines }).map((_, i) => (
        <div key={i} className={`h-4 bg-warmBorder rounded-full ${i === 0 ? 'w-3/4' : i % 2 === 0 ? 'w-full' : 'w-5/6'}`} />
      ))}
    </div>
  )
}
