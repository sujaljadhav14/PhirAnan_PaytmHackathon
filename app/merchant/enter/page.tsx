'use client'
import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { PhirAanaLogo } from '@/src/components/PhirAanaLogo'

export default function MerchantEnterPage() {
  const router = useRouter()
  const [missing, setMissing] = useState(false)

  useEffect(() => {
    const hash = window.location.hash.replace(/^#/, '').trim()
    if (hash) {
      localStorage.setItem('pa_merchant_token', hash)
      window.history.replaceState(null, '', window.location.pathname)
      router.replace('/merchant')
    } else {
      setMissing(true)
    }
  }, [router])

  if (!missing) {
    return (
      <main className="min-h-screen bg-paper flex items-center justify-center px-6">
        <p className="text-ink font-bold text-base">Opening your shop dashboard…</p>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-paper flex flex-col items-center justify-center px-6">
      <div className="w-full max-w-sm bg-card border-2 border-warmBorder rounded-card p-6 text-center flex flex-col gap-4"
        style={{ boxShadow: '4px 4px 0px rgba(16, 26, 43, 0.08)' }}>
        <div className="flex justify-center">
          <PhirAanaLogo size="sm" />
        </div>
        <h1 className="text-ink font-bold text-2xl">Open your shop</h1>
        <p className="text-muted text-sm">
          No shop token was found in this link. Create a new shop or open the sample dashboard.
        </p>
        <Link
          href="/merchant/new"
          className="h-14 bg-ink text-card font-bold text-base rounded-btn flex items-center justify-center"
          style={{ boxShadow: '3px 3px 0px rgba(16, 26, 43, 0.15)' }}
        >
          Create my shop
        </Link>
        <Link
          href="/merchant"
          className="h-14 bg-card text-ink font-bold text-base rounded-btn border-2 border-ink flex items-center justify-center"
        >
          Open sample dashboard
        </Link>
      </div>
    </main>
  )
}
