'use client'
import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { PrimaryButton } from './Button'
import { api, tokens } from '@/src/lib/api'

type Choice = { code: string; name: string; created_at: string }

/**
 * Open an existing shop with the WhatsApp number saved on it (demo: no OTP, no
 * password). With `upiId` (from a scanned QR) only that QR's shop can match.
 */
export function MerchantSignIn({ upiId, onCreateNew }: { upiId?: string; onCreateNew?: () => void }) {
  const router = useRouter()
  const [phone, setPhone] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [choices, setChoices] = useState<Choice[] | null>(null)

  const signIn = async (shopCode?: string) => {
    if (!/^[6-9]\d{9}$/.test(phone)) {
      setError('Enter the 10-digit WhatsApp number you saved for your shop.')
      return
    }
    setError(null)
    setBusy(true)
    try {
      const r = await api.login({ phone, upi_id: upiId, shop_code: shopCode })
      if (r.status === 'choose') {
        setChoices(r.shops)
        return
      }
      tokens.setMerchant(r.merchant_token)
      router.replace('/merchant')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not open your shop. Try again.')
    } finally {
      setBusy(false)
    }
  }

  if (choices) {
    return (
      <div className="flex flex-col gap-3">
        <p className="text-ink text-sm font-medium">This number is saved on more than one shop. Which one?</p>
        {choices.map((c) => (
          <button
            key={c.code}
            type="button"
            disabled={busy}
            onClick={() => signIn(c.code)}
            className="min-h-[56px] bg-card border-2 border-warmBorder rounded-card px-4 py-2 text-left flex flex-col justify-center disabled:opacity-60"
          >
            <span className="text-ink font-bold text-base">{c.name}</span>
            <span className="text-muted text-xs">
              Shop code {c.code} · created {new Date(c.created_at).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short' })}
            </span>
          </button>
        ))}
        {error && (
          <p className="text-danger text-sm" role="alert">
            {error}
          </p>
        )}
        <button type="button" onClick={() => setChoices(null)} className="text-muted text-sm underline min-h-[40px]">
          Use another number
        </button>
      </div>
    )
  }

  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault()
        signIn()
      }}
    >
      <label className="text-muted text-xs font-medium block -mb-1" htmlFor="signin-phone">
        WhatsApp number saved for your shop
      </label>
      <div className="flex items-center bg-card border-2 border-warmBorder rounded-card px-4 h-14 gap-2 focus-within:border-ink">
        <span className="text-ink font-bold">+91</span>
        <input
          id="signin-phone"
          value={phone}
          onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
          placeholder="98XXX XXX10"
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          className="flex-1 bg-transparent border-0 text-ink text-base font-medium focus:outline-none"
        />
      </div>
      {error && (
        <p className="text-danger text-sm" role="alert">
          {error}
        </p>
      )}
      <PrimaryButton type="submit" disabled={busy || phone.length !== 10}>
        {busy ? 'Opening…' : 'Open my shop'}
      </PrimaryButton>
      <p className="text-muted text-xs text-center">Demo sign-in: no password or OTP yet.</p>
      {onCreateNew && (
        <button type="button" onClick={onCreateNew} className="text-muted text-sm underline min-h-[40px]">
          Create a new shop instead
        </button>
      )}
    </form>
  )
}
