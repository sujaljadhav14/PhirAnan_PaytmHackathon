'use client'
import React, { useState } from 'react'
import { PrimaryButton } from '@/src/components/Button'
import { Ribbon } from '@/src/components/Ribbon'
import { MOCK_SHOP_NAME_FOR_STOP } from '@/src/lib/data'

export default function StopMessagesPage() {
  // Phase 3: POST /api/stop/{token} (token from the URL) returns the shop name
  const [undone, setUndone] = useState(false)

  if (undone) {
    return (
      <main className="min-h-screen bg-paper flex flex-col max-w-[480px] mx-auto">
        <Ribbon />
        <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
          <div className="w-16 h-16 rounded-full bg-teal/10 border-2 border-teal flex items-center justify-center mx-auto mb-4">
            <svg className="w-7 h-7 text-teal" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-ink font-bold text-xl mb-2">You&apos;re still opted in.</h2>
          <p className="text-muted text-sm">We&apos;ve cancelled the stop request.</p>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-paper flex flex-col max-w-[480px] mx-auto">
      <Ribbon />
      <div className="flex-1 w-full flex flex-col gap-4 text-center justify-center px-6">
        <div className="w-16 h-16 rounded-full bg-paper border-2 border-dashed border-warmBorder flex items-center justify-center mx-auto">
          <svg className="w-7 h-7 text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
          </svg>
        </div>

        <div>
          <h1 className="text-ink font-bold text-2xl mb-2">Messages stopped</h1>
          <p className="text-muted text-sm leading-relaxed">
            You will not get WhatsApp offers from <strong className="text-ink">{MOCK_SHOP_NAME_FOR_STOP}</strong> any more.
          </p>
        </div>

        <PrimaryButton onClick={() => setUndone(true)}>
          Undo
        </PrimaryButton>

        <p className="text-muted text-xs">
          If you change your mind, ask the shop to send you a new join link.
        </p>
      </div>
    </main>
  )
}
