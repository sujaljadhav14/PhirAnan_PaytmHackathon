'use client'
import React from 'react'
import Link from 'next/link'
import { PhirAanaLogo } from './PhirAanaLogo'

/** "Token missing" state for merchant screens (UI_SPEC §8): create a shop, or open an existing one with its WhatsApp number. */
export function MerchantStart({ invalid = false }: { invalid?: boolean }) {
  return (
    <main className="min-h-screen bg-paper flex flex-col items-center justify-center px-6">
      <div
        className="w-full max-w-sm bg-card border-2 border-warmBorder rounded-card p-6 text-center flex flex-col gap-4"
        style={{ boxShadow: '4px 4px 0px rgba(16, 26, 43, 0.08)' }}
      >
        <div className="flex justify-center">
          <PhirAanaLogo size="sm" />
        </div>
        <h1 className="text-ink font-bold text-2xl">{invalid ? 'This shop link has expired' : 'Create or open your shop'}</h1>
        <p className="text-muted text-sm">
          {invalid
            ? 'This browser has an old shop link. Open your shop with its WhatsApp number, or create it again.'
            : 'Scan your Paytm QR to create your shop. Already have one? Open it with the WhatsApp number you saved.'}
        </p>
        <Link
          href="/merchant/new"
          className="h-14 bg-ink text-card font-bold text-base rounded-btn flex items-center justify-center"
          style={{ boxShadow: '3px 3px 0px rgba(16, 26, 43, 0.15)' }}
        >
          Create my shop
        </Link>
        <Link
          href="/merchant/enter"
          className="h-14 bg-card text-ink font-bold text-base rounded-btn border-2 border-ink flex items-center justify-center"
        >
          I already have a shop
        </Link>
      </div>
    </main>
  )
}
