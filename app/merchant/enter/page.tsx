'use client'
import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { PhirAanaLogo } from '@/src/components/PhirAanaLogo'
import { MerchantSignIn } from '@/src/components/MerchantSignIn'
import { tokens } from '@/src/lib/api'

// Two ways in for a shop that already exists:
// 1. "Open on my laptop" link: /merchant/enter#<merchant token>. The fragment is never
//    sent to a server; this page moves it into localStorage, clears it from the address
//    bar and opens the dashboard.
// 2. No link: sign in with the shop's WhatsApp number (demo: no OTP, no password).
export default function MerchantEnterPage() {
  const router = useRouter()
  const [view, setView] = useState<'opening' | 'sign_in'>('opening')
  const [hasToken, setHasToken] = useState(false)

  useEffect(() => {
    const hash = window.location.hash.replace(/^#/, '').trim()
    if (hash) {
      tokens.setMerchant(hash)
      window.history.replaceState(null, '', window.location.pathname)
      router.replace('/merchant')
      return
    }
    setHasToken(Boolean(tokens.merchant()))
    setView('sign_in')
  }, [router])

  if (view === 'opening') {
    return (
      <main className="min-h-screen bg-paper flex items-center justify-center px-6">
        <p className="text-ink font-bold text-base">Opening your shop dashboard…</p>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-paper flex flex-col items-center justify-center px-6 py-10">
      <div
        className="w-full max-w-sm bg-card border-2 border-warmBorder rounded-card p-6 flex flex-col gap-4"
        style={{ boxShadow: '4px 4px 0px rgba(16, 26, 43, 0.08)' }}
      >
        <div className="flex justify-center">
          <PhirAanaLogo size="sm" />
        </div>
        <div className="text-center">
          <h1 className="text-ink font-bold text-2xl">Open your shop</h1>
          <p className="text-muted text-sm mt-1">Type the WhatsApp number you gave when you set up your shop.</p>
        </div>
        <MerchantSignIn />
        {hasToken && (
          <Link href="/merchant" className="text-muted text-sm underline text-center min-h-[40px] flex items-center justify-center">
            Open the shop already on this device
          </Link>
        )}
        <Link href="/merchant/new" className="text-muted text-sm underline text-center min-h-[40px] flex items-center justify-center">
          New here? Create my shop
        </Link>
      </div>
    </main>
  )
}
