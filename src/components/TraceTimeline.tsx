'use client'
import React from 'react'
import type { TraceStep } from '@/src/lib/types'

interface TraceTimelineProps {
  steps: TraceStep[]
  isLoading?: boolean
}

const stepIcons: Record<string, React.ReactNode> = {
  tool: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
    </svg>
  ),
  llm: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
    </svg>
  ),
  guardrail: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
    </svg>
  ),
  fallback: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
    </svg>
  ),
}

export function TraceTimeline({ steps, isLoading }: TraceTimelineProps) {
  return (
    <div className="bg-card border-2 border-warmBorder rounded-card p-[14px] mb-3.5"
      style={{ boxShadow: '3px 3px 0px rgba(16, 26, 43, 0.06)' }}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-[12px] font-bold tracking-[2px] uppercase text-teal">
          WHAT I CHECKED
        </span>
        {isLoading && (
          <span className="flex items-center gap-1.5 text-xs text-muted">
            <span className="w-1.5 h-1.5 rounded-full bg-teal animate-pulse" />
            Checking…
          </span>
        )}
      </div>
      <div className="flex flex-col space-y-1.5">
        {steps.map((step) => (
          <div key={step.step} className="flex items-center space-x-2 animate-fade-in">
            <span className="text-teal shrink-0">
              {stepIcons[step.type] ?? stepIcons.tool}
            </span>
            <span className="text-[13px] text-ink font-medium leading-tight">{step.summary}</span>
          </div>
        ))}
        {isLoading && (
          <div className="flex items-center space-x-2">
            <span className="w-4 h-4 rounded-full bg-warmBorder animate-pulse shrink-0" />
            <span className="w-32 h-3 bg-warmBorder rounded animate-pulse" />
          </div>
        )}
      </div>
    </div>
  )
}
