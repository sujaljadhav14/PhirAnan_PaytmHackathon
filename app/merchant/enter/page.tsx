'use client'
import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { MerchantStart } from '@/src/components/MerchantStart'
import { tokens } from '@/src/lib/api'

// "Open on my laptop": /merchant/enter#<merchant token>. The fragment is never sent to a
// server; this page moves it into localStorage, clears it from the address bar and opens
// the dashboard.
export default function MerchantEnterPage() {
  const router = useRouter()
  const [missing, setMissing] = useState(false)

  useEffect(() => {
    const hash = window.location.hash.replace(/^#/, '').trim()
    if (hash) {
      tokens.setMerchant(hash)
      window.history.replaceState(null, '', window.location.pathname)
      router.replace('/merchant')
    } else if (tokens.merchant()) {
      router.replace('/merchant')
    } else {
      setMissing(true)
    }
  }, [router])

  if (missing) return <MerchantStart />
  return (
    <main className="min-h-screen bg-paper flex items-center justify-center px-6">
      <p className="text-ink font-bold text-base">Opening your shop dashboard…</p>
    </main>
  )
}
