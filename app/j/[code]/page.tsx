'use client'
import React, { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Ribbon } from '@/src/components/Ribbon'
import { ShopAvatar } from '@/src/components/ShopAvatar'
import { PhoneInput, ConsentCheckbox, LanguageChips } from '@/src/components/FormElements'
import { PrimaryButton } from '@/src/components/Button'
import { StampBadge } from '@/src/components/StampBadge'
import { LoadingSkeleton, ErrorState } from '@/src/components/States'
import { getShopByCode, getMockJoinResult } from '@/src/lib/data'
import { maskPhone } from '@/src/lib/wa'
import type { ShopPublic, JoinResult } from '@/src/lib/types'

type PageState = 'loading' | 'join' | 'returning' | 'stamped' | 'already_today' | 'not_found' | 'error'

function validatePhone(phone: string): string | null {
  if (!phone) return 'Mobile number is required'
  if (!/^[6-9]\d{9}$/.test(phone)) return 'Enter a valid 10-digit Indian mobile number starting with 6–9'
  return null
}

export default function JoinPage() {
  const params = useParams()
  const router = useRouter()
  const code = params.code as string

  const [pageState, setPageState] = useState<PageState>('loading')
  const [shop, setShop] = useState<ShopPublic | null>(null)
  const [phone, setPhone] = useState('')
  const [name, setName] = useState('')
  const [language, setLanguage] = useState('en')
  const [consent, setConsent] = useState(false)
  const [phoneError, setPhoneError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [joinResult, setJoinResult] = useState<JoinResult | null>(null)
  const [offline, setOffline] = useState(false)

  useEffect(() => {
    // Phase 1: use mock data
    setTimeout(() => {
      const found = getShopByCode(code)
      if (!found) {
        setPageState('not_found')
        return
      }
      setShop(found)
      const token = localStorage.getItem('pa_customer_token')
      if (token) {
        setPageState('returning')
      } else {
        setPageState('join')
      }
    }, 300)

    // Listen for offline
    const handleOffline = () => setOffline(true)
    const handleOnline = () => setOffline(false)
    window.addEventListener('offline', handleOffline)
    window.addEventListener('online', handleOnline)
    return () => {
      window.removeEventListener('offline', handleOffline)
      window.removeEventListener('online', handleOnline)
    }
  }, [code])

  const handleGetStamp = async () => {
    const err = validatePhone(phone)
    if (err) { setPhoneError(err); return }
    setPhoneError(null)
    setIsSubmitting(true)

    // Phase 1: mock
    await new Promise(r => setTimeout(r, 500))
    const result = getMockJoinResult(consent)
    localStorage.setItem('pa_customer_token', result.customerToken)
    setJoinResult(result)
    setIsSubmitting(false)
    setPageState('stamped')
  }

  const handleQuickStamp = async () => {
    setIsSubmitting(true)
    await new Promise(r => setTimeout(r, 400))
    setJoinResult(getMockJoinResult(false))
    setIsSubmitting(false)
    setPageState('stamped')
  }

  if (offline) {
    return (
      <div className="min-h-screen bg-paper flex items-center justify-center">
        <ErrorState title="You are offline" description="Check your connection and try again." onRetry={() => window.location.reload()} />
      </div>
    )
  }

  if (pageState === 'loading') {
    return (
      <div className="min-h-screen bg-paper flex flex-col max-w-[480px] mx-auto">
        <LoadingSkeleton lines={5} />
      </div>
    )
  }

  if (pageState === 'not_found') {
    return (
      <div className="min-h-screen bg-paper flex items-center justify-center px-6">
        <div className="text-center">
          <h1 className="text-ink font-bold text-2xl mb-2">Shop not found</h1>
          <p className="text-muted text-sm">This QR code may be outdated or incorrect. Ask the shop owner for a new one.</p>
        </div>
      </div>
    )
  }

  if (pageState === 'stamped' && joinResult) {
    // C2 — Stamped state
    return <StampedScreen joinResult={joinResult} consent={consent} phone={phone} onLane={() => router.push('/lane')} />
  }

  if (!shop) return null

  if (pageState === 'already_today') {
    return (
      <div className="min-h-screen bg-paper flex flex-col max-w-[480px] mx-auto px-6 py-8">
        <Ribbon />
        <div className="flex flex-col items-center justify-center flex-1 text-center">
          <div className="w-20 h-20 rounded-full bg-amber/20 border-2 border-dashed border-amber flex items-center justify-center mb-4">
            <svg className="w-9 h-9 text-amber" fill="currentColor" viewBox="0 0 24 24"><path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          </div>
          <h2 className="text-ink font-bold text-2xl mb-2">You already have today&apos;s stamp.</h2>
          <p className="text-muted text-sm mb-6">Come back tomorrow for your next stamp at {shop.name}.</p>
          <button onClick={() => router.push('/lane')} className="h-12 px-6 bg-ink text-card font-bold rounded-btn">
            See my lane
          </button>
        </div>
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-paper flex flex-col max-w-[480px] mx-auto">
      <Ribbon />
      <div className="flex flex-col px-6 pt-7 pb-4 flex-1 justify-between">
        {/* Top section */}
        <div className="flex flex-col gap-3">
          {/* Brand header */}
          <header>
            <span className="text-teal text-xs font-bold tracking-[2px] uppercase block">PHIR AANA</span>
          </header>
          {/* Shop identity */}
          <section className="flex items-center gap-3.5 mt-0.5">
            <ShopAvatar name={shop.name} />
            <div>
              <h2 className="text-ink font-bold text-[19px] leading-tight tracking-tight">{shop.name}</h2>
              <p className="text-muted text-sm leading-snug">{shop.lane.name} · {shop.category}</p>
            </div>
          </section>
          {/* Headline */}
          <section className="mt-1">
            <h1 className="text-ink text-[30px] font-bold leading-[34px] tracking-tight">Collect your stamp</h1>
            <p className="text-muted text-[15px] leading-snug mt-1">
              You just paid here. Join in 10 seconds. No app to install.
            </p>
          </section>
        </div>

        {/* Form */}
        <section className="flex flex-col gap-2.5 my-auto">
          {pageState === 'returning' ? (
            /* Returning customer */
            <div className="bg-card border-2 border-warmBorder rounded-card p-4 text-center">
              <p className="text-ink font-bold text-base mb-1">Welcome back!</p>
              <p className="text-muted text-sm">Tap below to collect your stamp.</p>
            </div>
          ) : (
            <>
              <PhoneInput value={phone} onChange={setPhone} error={phoneError ?? undefined} />
              {/* Name */}
              <div className="bg-card border-2 border-warmBorder rounded-card px-4 py-2.5 flex flex-col justify-center">
                <label className="text-muted text-xs font-medium leading-none mb-1" htmlFor="name-input">Your name (optional)</label>
                <input
                  id="name-input"
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder=""
                  className="w-full bg-transparent p-0 border-0 text-ink font-medium text-base leading-none focus:ring-0 focus:outline-none"
                />
              </div>
              <LanguageChips value={language} onChange={setLanguage} />
              <ConsentCheckbox shopName={shop.name} checked={consent} onChange={setConsent} />
            </>
          )}
        </section>

        {/* Bottom actions */}
        <footer className="flex flex-col items-center gap-2 mt-auto">
          <PrimaryButton
            onClick={pageState === 'returning' ? handleQuickStamp : handleGetStamp}
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Collecting…' : pageState === 'returning' ? 'Stamp me' : 'Get my stamp'}
          </PrimaryButton>
          <p className="text-muted text-[13px] text-center font-medium leading-tight">
            {shop.rewardText ? `Your ${shop.rewardAfter}${ordinal(shop.rewardAfter)} stamp: ${shop.rewardText}` : ''}
          </p>
          <div className="pt-2 pb-0.5">
            <span className="text-muted text-[11px] text-center block opacity-75">Concept screen with sample data</span>
          </div>
        </footer>
      </div>
    </main>
  )
}

function ordinal(n: number): string {
  if (n % 100 >= 11 && n % 100 <= 13) return 'th'
  switch (n % 10) {
    case 1: return 'st'; case 2: return 'nd'; case 3: return 'rd'; default: return 'th'
  }
}

function StampedScreen({ joinResult, consent, phone, onLane }: { joinResult: JoinResult; consent: boolean; phone: string; onLane: () => void }) {
  const n = joinResult.stampCountAtShop
  const more = joinResult.reward.target - joinResult.reward.progress
  return (
    <main className="min-h-screen bg-paper flex flex-col max-w-[480px] mx-auto">
      <Ribbon />
      <div className="flex flex-col px-6 pt-10 pb-6 flex-1 items-center justify-between">
        {/* Stamp badge */}
        <div className="flex flex-col items-center gap-4 mt-6">
          {/* Dashed teal ring with amber circle */}
          <StampBadge tilted size="lg" />

          <div className="text-center">
            <p className="text-muted text-sm font-medium">You are now a regular at</p>
            <h2 className="text-ink font-bold text-2xl tracking-tight">{joinResult.shop.name}</h2>
          </div>

          {/* Stamp pill */}
          <div className="bg-ink text-card text-sm font-bold rounded-full px-4 py-1.5">
            Stamp {n} on your {joinResult.lane.name}
          </div>

          {/* Reward progress */}
          {more > 0 && (
            <p className="text-muted text-sm text-center">
              {more} more stamp{more !== 1 ? 's' : ''} for {joinResult.reward.text}
            </p>
          )}

          {/* Consent note */}
          {consent && phone && (
            <div
              className="bg-card border-2 border-warmBorder rounded-card p-4 w-full text-sm text-muted"
              style={{ boxShadow: '4px 4px 0px rgba(16, 26, 43, 0.06)' }}
            >
              <p>Offers on WhatsApp, only from this shop. Sent to {maskPhone(phone)}. Stop any time from the shop&apos;s card.</p>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex flex-col w-full gap-3 mt-8">
          <PrimaryButton onClick={onLane}>See my lane on the map</PrimaryButton>
          <button className="text-muted text-sm underline text-center">Not now</button>
          <span className="text-muted text-[11px] text-center block opacity-75">Concept screen with sample data</span>
        </div>
      </div>
    </main>
  )
}
