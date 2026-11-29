'use client'
import React, { useCallback, useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { DataRibbon } from '@/src/components/Ribbon'
import { ShopAvatar } from '@/src/components/ShopAvatar'
import { PhoneInput, ConsentCheckbox, LanguageChips } from '@/src/components/FormElements'
import { PrimaryButton } from '@/src/components/Button'
import { StampBadge } from '@/src/components/StampBadge'
import { StampCard } from '@/src/components/StampCard'
import { PhirAanaLogo } from '@/src/components/PhirAanaLogo'
import { LoadingSkeleton, ErrorState } from '@/src/components/States'
import { api, ApiClientError, tokens, type ApiShop, type JoinResponse } from '@/src/lib/api'
import { maskPhone } from '@/src/lib/wa'
import { ordinal } from '@/src/lib/format'
import { useOnline } from '@/src/lib/useOnline'
import { quietLocation } from '@/src/lib/geo'

type PageState = 'loading' | 'join' | 'returning' | 'stamped' | 'not_found' | 'error'

// Same rule as the server (^[6-9]\d{9}$); the server checks again.
function validatePhone(phone: string): string | null {
  if (!phone) return 'Mobile number is required'
  if (!/^[6-9]\d{9}$/.test(phone)) return 'Enter a valid 10-digit Indian mobile number starting with 6–9'
  return null
}

export default function JoinPage() {
  const params = useParams()
  const router = useRouter()
  const code = params.code as string
  const online = useOnline()

  const [pageState, setPageState] = useState<PageState>('loading')
  const [shop, setShop] = useState<ApiShop | null>(null)
  const [returningName, setReturningName] = useState<string | null>(null)
  const [alreadyConsented, setAlreadyConsented] = useState<boolean | null>(null)
  const [phone, setPhone] = useState('')
  const [name, setName] = useState('')
  const [language, setLanguage] = useState('en')
  const [consent, setConsent] = useState(false)
  const [phoneError, setPhoneError] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [joinResult, setJoinResult] = useState<JoinResponse | null>(null)

  const loadShop = useCallback(async () => {
    setPageState('loading')
    try {
      const s = await api.shop(code)
      setShop(s)
      setAlreadyConsented(s.customer_consent)
      if (tokens.customer()) {
        setReturningName(tokens.customerName())
        setPageState('returning')
      } else {
        setPageState('join')
      }
    } catch (e) {
      setPageState(e instanceof ApiClientError && e.code === 'shop_not_found' ? 'not_found' : 'error')
    }
  }, [code])

  useEffect(() => {
    loadShop()
  }, [loadShop])

  const submit = async (withPhone: boolean) => {
    if (withPhone) {
      const err = validatePhone(phone)
      if (err) {
        setPhoneError(err)
        return
      }
    }
    setPhoneError(null)
    setFormError(null)
    setIsSubmitting(true)
    try {
      // A neighbour's link carries ?from=<their code>; the server records it only on a first visit.
      const from = new URLSearchParams(window.location.search).get('from') ?? undefined
      // Generous location check: only if already allowed; the server records geo_ok and never blocks.
      const here = await quietLocation()
      const result = await api.join({
        shop_code: code,
        phone: withPhone ? phone : undefined,
        name: withPhone ? name.trim() || undefined : undefined,
        language,
        consent,
        from,
        lat: here?.lat,
        lon: here?.lon,
      })
      tokens.setCustomer(result.customer_token, result.customer.name)
      setJoinResult(result)
      setPageState('stamped')
    } catch (e) {
      if (e instanceof ApiClientError && (e.code === 'invalid_phone' || e.code === 'phone_required')) {
        setPhoneError(e.message)
      } else if (e instanceof ApiClientError && e.code === 'shop_not_found') {
        setPageState('not_found')
      } else {
        setFormError(e instanceof Error ? e.message : 'Something went wrong. Please try again.')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const notMe = () => {
    tokens.clearCustomer()
    setReturningName(null)
    setPageState('join')
  }

  if (!online) {
    return (
      <div className="min-h-screen bg-paper flex items-center justify-center">
        <ErrorState title="You are offline" description="Check your connection and try again." onRetry={() => window.location.reload()} />
      </div>
    )
  }

  if (pageState === 'loading') {
    return (
      <div className="min-h-screen bg-paper flex flex-col max-w-[480px] mx-auto pt-6">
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

  if (pageState === 'error' || !shop) {
    return (
      <div className="min-h-screen bg-paper flex items-center justify-center">
        <ErrorState title="Could not open this shop" description="Please try again in a moment." onRetry={loadShop} />
      </div>
    )
  }

  if (pageState === 'stamped' && joinResult) {
    if (joinResult.stamp.already_today) {
      return (
        <div className="min-h-screen bg-paper flex flex-col max-w-[480px] mx-auto">
          <DataRibbon mode={joinResult.shop.is_sample ? 'sample_mixed' : 'live'} />
          <div className="flex flex-col items-center justify-center flex-1 text-center px-6 py-8">
            <StampBadge tilted size="md" />
            <h2 className="text-ink font-bold text-2xl mb-2 mt-6">You already have today&apos;s stamp.</h2>
            <p className="text-muted text-sm mb-5">Come back tomorrow for your next stamp at {joinResult.shop.name}.</p>
            <div className="w-full mb-6 text-left">
              <StampCard progress={joinResult.reward.progress} target={joinResult.reward.target} rewardText={joinResult.reward.text} />
            </div>
            <PrimaryButton onClick={() => router.push('/lane')}>See my lane on the map</PrimaryButton>
          </div>
        </div>
      )
    }
    return <StampedScreen joinResult={joinResult} phone={phone} onLane={() => router.push('/lane')} onLater={() => router.push('/')} />
  }

  return (
    <main className="min-h-screen bg-paper flex flex-col max-w-[480px] mx-auto">
      <DataRibbon mode={shop.is_sample ? 'sample_mixed' : 'live'} />
      <div className="flex flex-col px-6 pt-7 pb-4 flex-1 justify-between">
        <div className="flex flex-col gap-3">
          <header>
            <PhirAanaLogo size="xs" />
          </header>
          <section className="flex items-center gap-3.5 mt-0.5">
            <ShopAvatar name={shop.name} />
            <div>
              <h2 className="text-ink font-bold text-[19px] leading-tight tracking-tight">{shop.name}</h2>
              <p className="text-muted text-sm leading-snug">
                {shop.lane.name} · {shop.category}
              </p>
            </div>
          </section>
          <section className="mt-1">
            <h1 className="text-ink text-[30px] font-bold leading-[34px] tracking-tight">
              {pageState === 'returning' ? `Welcome back${returningName ? `, ${returningName}` : ''}` : 'Collect your stamp'}
            </h1>
            <p className="text-muted text-[15px] leading-snug mt-1">
              {pageState === 'returning' ? 'One tap and your stamp is in.' : 'You just paid here. Join in 10 seconds. No app to install.'}
            </p>
          </section>
        </div>

        <section className="flex flex-col gap-2.5 my-auto py-4">
          {pageState === 'join' && (
            <>
              <PhoneInput value={phone} onChange={setPhone} error={phoneError ?? undefined} />
              <div className="bg-card border-2 border-warmBorder rounded-card px-4 py-2.5 flex flex-col justify-center">
                <label className="text-muted text-xs font-medium leading-none mb-1" htmlFor="name-input">
                  Your name (optional)
                </label>
                <input
                  id="name-input"
                  type="text"
                  value={name}
                  maxLength={60}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-transparent p-0 border-0 text-ink font-medium text-base leading-none focus:ring-0 focus:outline-none"
                />
              </div>
              <LanguageChips value={language} onChange={setLanguage} />
              <ConsentCheckbox shopName={shop.name} checked={consent} onChange={setConsent} />
              <p className="text-muted text-[11px] leading-snug px-1">
                Your number is not verified by OTP. It is used only for your stamps and, if you tick the box, offers from this shop.
              </p>
            </>
          )}
          {pageState === 'returning' && alreadyConsented === false && (
            <ConsentCheckbox shopName={shop.name} checked={consent} onChange={setConsent} />
          )}
          {formError && (
            <p className="text-danger text-sm text-center" role="alert">
              {formError}
            </p>
          )}
        </section>

        <footer className="flex flex-col items-center gap-2 mt-auto">
          <PrimaryButton onClick={() => submit(pageState === 'join')} disabled={isSubmitting}>
            {isSubmitting ? 'Collecting…' : pageState === 'returning' ? 'Stamp me' : 'Get my stamp'}
          </PrimaryButton>
          {pageState === 'returning' && (
            <button onClick={notMe} className="text-muted text-sm underline min-h-[48px]">
              Not you? Use another number
            </button>
          )}
          <p className="text-muted text-[13px] text-center font-medium leading-tight">
            Your {ordinal(shop.reward_after)} stamp: {shop.reward_text}
          </p>
        </footer>
      </div>
    </main>
  )
}


function StampedScreen({
  joinResult,
  phone,
  onLane,
  onLater,
}: {
  joinResult: JoinResponse
  phone: string
  onLane: () => void
  onLater: () => void
}) {
  return (
    <main className="min-h-screen bg-paper flex flex-col max-w-[480px] mx-auto">
      <DataRibbon mode={joinResult.shop.is_sample ? 'sample_mixed' : 'live'} />
      <div className="flex flex-col px-6 pt-10 pb-6 flex-1 items-center justify-between">
        <div className="flex flex-col items-center gap-4 mt-6 w-full">
          <StampBadge tilted size="lg" />
          <div className="text-center">
            <p className="text-muted text-sm font-medium">You are now a regular at</p>
            <h2 className="text-ink font-bold text-2xl tracking-tight">{joinResult.shop.name}</h2>
          </div>
          <StampCard
            progress={joinResult.reward.progress}
            target={joinResult.reward.target}
            rewardText={joinResult.reward.text}
            justStamped
          />
          <div className="bg-ink text-card text-sm font-bold rounded-full px-4 py-1.5">
            {joinResult.lane.collected} of {joinResult.lane.total} shops collected on {joinResult.lane.name}
          </div>
          {joinResult.consent.whatsapp_offers && (
            <div
              className="bg-card border-2 border-warmBorder rounded-card p-4 w-full text-sm text-muted"
              style={{ boxShadow: '4px 4px 0px rgba(16, 26, 43, 0.06)' }}
            >
              <p>
                Offers on WhatsApp, only from this shop{phone ? `. Sent to ${maskPhone(phone)}` : ''}. Stop any time from the
                shop&apos;s card.
              </p>
            </div>
          )}
        </div>
        <div className="flex flex-col w-full gap-3 mt-8">
          <PrimaryButton onClick={onLane}>See my lane on the map</PrimaryButton>
          <button onClick={onLater} className="text-muted text-sm underline text-center min-h-[48px]">
            Not now
          </button>
        </div>
      </div>
    </main>
  )
}
