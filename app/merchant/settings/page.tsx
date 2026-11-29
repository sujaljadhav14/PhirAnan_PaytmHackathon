'use client'
import React, { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { Check } from 'lucide-react'
import { DataRibbon } from '@/src/components/Ribbon'
import { MerchantTabBar, MerchantSideRail } from '@/src/components/MerchantNav'
import { MerchantStart } from '@/src/components/MerchantStart'
import { PrimaryButton } from '@/src/components/Button'
import { ErrorState, LoadingSkeleton } from '@/src/components/States'
import { Toast } from '@/src/components/Toast'
import { api, ApiClientError, tokens, type MerchantShop } from '@/src/lib/api'
import { config } from '@/src/config'

type Status = 'loading' | 'no_token' | 'invalid_token' | 'error' | 'ready'

// "My shop": edit what was set at onboarding (the name from the QR is often the
// account holder's name, not the shop's). Location is not editable here.
export default function MerchantSettingsPage() {
  const [status, setStatus] = useState<Status>('loading')
  const [shop, setShop] = useState<MerchantShop | null>(null)
  const [name, setName] = useState('')
  const [category, setCategory] = useState('tea')
  const [rewardText, setRewardText] = useState('')
  const [rewardAfter, setRewardAfter] = useState<number>(config.stamps.rewardAfterDefault)
  const [laneOptIn, setLaneOptIn] = useState(true)
  const [newPhone, setNewPhone] = useState('')
  const [removePhone, setRemovePhone] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  const fill = (s: MerchantShop) => {
    setShop(s)
    setName(s.name)
    setCategory(s.category)
    setRewardText(s.reward_text)
    setRewardAfter(s.reward_after)
    setLaneOptIn(s.lane_opt_in)
    setNewPhone('')
    setRemovePhone(false)
  }

  const load = useCallback(async () => {
    if (!tokens.merchant()) return setStatus('no_token')
    try {
      fill(await api.me())
      setStatus('ready')
    } catch (e) {
      if (e instanceof ApiClientError && e.status === 401) setStatus(e.code === 'merchant_token_invalid' ? 'invalid_token' : 'no_token')
      else setStatus('error')
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const save = async () => {
    if (newPhone && !/^[6-9]\d{9}$/.test(newPhone)) {
      setError('Enter a valid 10-digit WhatsApp number, or leave it empty.')
      return
    }
    setError(null)
    setSaving(true)
    try {
      const updated = await api.updateShop({
        name: name.trim(),
        category,
        reward_text: rewardText.trim(),
        reward_after: rewardAfter,
        lane_opt_in: laneOptIn,
        ...(removePhone ? { whatsapp_phone: '' } : newPhone ? { whatsapp_phone: newPhone } : {}),
      })
      fill(updated)
      setToast('Shop details saved')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save. Try again.')
    } finally {
      setSaving(false)
    }
  }

  if (status === 'no_token') return <MerchantStart />
  if (status === 'invalid_token') return <MerchantStart invalid />
  if (status === 'error') {
    return (
      <div className="min-h-screen bg-paper flex items-center justify-center">
        <ErrorState title="Could not load your shop" description="Please try again in a moment." onRetry={load} />
      </div>
    )
  }

  return (
    <div className="flex min-h-screen bg-paper">
      <MerchantSideRail shopName={shop?.name} />
      <main className="flex-1 min-w-0 flex flex-col max-w-[480px] mx-auto lg:max-w-2xl pb-24 lg:pb-10">
        <DataRibbon mode={shop?.is_sample ? 'sample_mixed' : 'live'} />
        <div className="flex flex-col px-4 pt-4 lg:px-8 gap-4">
          <div>
            <span className="text-teal text-xs font-bold tracking-[2px] uppercase">Shop code {shop?.code}</span>
            <h1 className="text-[28px] leading-[36px] font-bold text-ink tracking-tight">My shop</h1>
            {shop?.upi_id_masked && <p className="text-muted text-sm">UPI ID from your QR: {shop.upi_id_masked}</p>}
          </div>

          {status === 'loading' || !shop ? (
            <LoadingSkeleton lines={6} />
          ) : (
            <>
              <div>
                <label className="text-muted text-xs font-medium block mb-1" htmlFor="shop-name">
                  Shop name
                </label>
                <input
                  id="shop-name"
                  value={name}
                  maxLength={60}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-14 bg-card border-2 border-warmBorder rounded-card px-4 text-ink text-base focus:border-ink focus:outline-none font-medium"
                />
                <p className="text-muted text-xs mt-1">Use the name customers know you by</p>
              </div>

              <div>
                <span className="text-muted text-xs font-medium block mb-1">Category</span>
                <div className="flex flex-wrap gap-2">
                  {config.categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      aria-pressed={category === cat}
                      className={`h-10 px-4 rounded-chip text-sm font-bold border-2 capitalize ${category === cat ? 'bg-amber text-ink border-ink' : 'bg-card text-ink border-warmBorder'}`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-muted text-xs font-medium block mb-1" htmlFor="reward">
                  Reward for regulars
                </label>
                <input
                  id="reward"
                  value={rewardText}
                  maxLength={80}
                  onChange={(e) => setRewardText(e.target.value)}
                  className="w-full h-14 bg-card border-2 border-warmBorder rounded-card px-4 text-ink text-base focus:border-ink focus:outline-none font-medium"
                />
                <div className="flex items-center gap-3 mt-2">
                  <span className="text-muted text-sm">After</span>
                  <button type="button" aria-label="Fewer stamps" onClick={() => setRewardAfter((n) => Math.max(config.stamps.rewardAfterMin, n - 1))} className="w-11 h-11 rounded-card border-2 border-warmBorder bg-card text-ink font-bold text-lg">
                    −
                  </button>
                  <span className="text-ink font-bold text-lg w-6 text-center">{rewardAfter}</span>
                  <button type="button" aria-label="More stamps" onClick={() => setRewardAfter((n) => Math.min(config.stamps.rewardAfterMax, n + 1))} className="w-11 h-11 rounded-card border-2 border-warmBorder bg-card text-ink font-bold text-lg">
                    +
                  </button>
                  <span className="text-muted text-sm">stamps</span>
                </div>
              </div>

              <div>
                <span className="text-muted text-xs font-medium block mb-1">WhatsApp number (for the “Message the shop” button)</span>
                <p className="text-ink text-sm mb-2">{shop.whatsapp_set && !removePhone ? 'A number is set.' : 'No number set.'}</p>
                <div className="flex items-center bg-card border-2 border-warmBorder rounded-card px-4 h-14 gap-2">
                  <span className="text-ink font-bold">+91</span>
                  <input
                    value={newPhone}
                    onChange={(e) => {
                      setNewPhone(e.target.value.replace(/\D/g, '').slice(0, 10))
                      setRemovePhone(false)
                    }}
                    placeholder={shop.whatsapp_set ? 'New number (optional)' : '98XXX XXX10'}
                    type="tel"
                    inputMode="numeric"
                    aria-label="New WhatsApp number"
                    className="flex-1 bg-transparent border-0 text-ink text-base font-medium focus:outline-none"
                  />
                </div>
                {shop.whatsapp_set && (
                  <button type="button" onClick={() => { setRemovePhone(true); setNewPhone('') }} className="text-muted text-sm underline mt-2 min-h-[40px]">
                    Remove the number
                  </button>
                )}
              </div>

              <button
                type="button"
                role="checkbox"
                aria-checked={laneOptIn}
                onClick={() => setLaneOptIn((v) => !v)}
                className="bg-card border-2 border-warmBorder rounded-card p-3.5 flex items-start gap-3 text-left"
              >
                <span className={`w-[22px] h-[22px] rounded-[4px] border-2 shrink-0 mt-0.5 flex items-center justify-center ${laneOptIn ? 'bg-teal border-teal text-card' : 'bg-card border-warmBorder'}`}>
                  {laneOptIn && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
                </span>
                <span>
                  <span className="text-ink font-bold text-sm block">Show my shop on the lane map to nearby shoppers</span>
                  <span className="text-muted text-xs">Shop name and location only</span>
                </span>
              </button>

              {error && (
                <p className="text-danger text-sm" role="alert">
                  {error}
                </p>
              )}
              <PrimaryButton onClick={save} disabled={saving || !name.trim() || !rewardText.trim()}>
                {saving ? 'Saving…' : 'Save changes'}
              </PrimaryButton>
              <Link href="/merchant/qr" className="text-muted text-sm underline text-center min-h-[48px] flex items-center justify-center">
                Show my QR
              </Link>
            </>
          )}
        </div>
      </main>
      <div className="lg:hidden">
        <MerchantTabBar />
      </div>
      {toast && <Toast message={toast} variant="success" onClose={() => setToast(null)} />}
    </div>
  )
}
