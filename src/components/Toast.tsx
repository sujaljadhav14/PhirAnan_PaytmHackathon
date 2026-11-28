'use client'
import React, { useEffect } from 'react'
import { CheckCircle2, AlertCircle, X } from 'lucide-react'

interface ToastProps {
  message: string
  variant?: 'default' | 'success' | 'error'
  onClose?: () => void
  durationMs?: number
}

export function Toast({ message, variant = 'default', onClose, durationMs = 3000 }: ToastProps) {
  useEffect(() => {
    if (!onClose || durationMs <= 0) return
    const t = setTimeout(onClose, durationMs)
    return () => clearTimeout(t)
  }, [onClose, durationMs])

  const border = variant === 'error' ? 'border-danger' : variant === 'success' ? 'border-teal' : 'border-ink'

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-20 left-1/2 -translate-x-1/2 z-50 bg-card border-2 ${border} rounded-card px-4 py-3 flex items-center gap-2.5 max-w-[90vw]`}
      style={{ boxShadow: '4px 4px 0px rgba(16, 26, 43, 0.14)' }}
    >
      {variant === 'error' ? (
        <AlertCircle className="w-4 h-4 text-danger shrink-0" />
      ) : (
        <CheckCircle2 className="w-4 h-4 text-teal shrink-0" />
      )}
      <span className="text-sm font-bold text-ink">{message}</span>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="ml-1 text-muted hover:text-ink min-w-[24px] min-h-[24px] flex items-center justify-center"
          aria-label="Dismiss"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  )
}
