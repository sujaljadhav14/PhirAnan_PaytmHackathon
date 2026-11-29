'use client'
import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import jsQR from 'jsqr'
import { CameraScanner } from '@/src/components/CameraScanner'
import { PhirAanaLogo } from '@/src/components/PhirAanaLogo'
import { PrimaryButton } from '@/src/components/Button'
import { JoinQr } from '@/src/components/JoinQr'
import { MerchantSignIn } from '@/src/components/MerchantSignIn'
import type { ParsedUpiQr } from '@/src/lib/qr'
import { parseUpiQr, maskUpiId, isValidUpiId } from '@/src/lib/qr'
import { api, tokens } from '@/src/lib/api'
import { config } from '@/src/config'

// MapLibre touches window, so the location picker only renders in the browser.
const LocationPicker = dynamic(() => import('@/src/components/LocationPicker').then((m) => m.LocationPicker), {
  ssr: false,
  loading: () => <div className="w-full h-44 rounded-card bg-mapBlock/40 animate-pulse" />,
})

type Step = 'scan' | 'existing' | 'details' | 'ready'

interface ShopForm {
  name: string
  category: string
  whatsappPhone: string
  rewardText: string
  rewardAfter: number
  laneOptIn: boolean
}

export default function MerchantNewPage() {
  const router = useRouter()
  const [step, setStep] = useState<Step>('scan')
  const [scanned, setScanned] = useState<ParsedUpiQr | null>(null)
  const [useManual, setUseManual] = useState(false)
  const [manualPa, setManualPa] = useState('')
  const [manualPn, setManualPn] = useState('')

  const [form, setForm] = useState<ShopForm>({
    name: '',
    category: 'tea',
    whatsappPhone: '',
    rewardText: '',
    rewardAfter: 5,
    laneOptIn: true,
  })
  const [isCreating, setIsCreating] = useState(false)
  const [location, setLocation] = useState<{ lat: number; lon: number } | null>(null)
  const [createError, setCreateError] = useState<string | null>(null)
  const [created, setCreated] = useState<{ joinUrl: string; merchantToken: string; shopName: string } | null>(null)

  const [checkingQr, setCheckingQr] = useState(false)

  // After a scan (camera, photo or typed): if this QR already has a shop, offer to open
  // it with the WhatsApp number instead of creating a second one.
  const handleScanned = async (result: ParsedUpiQr) => {
    setScanned(result)
    setForm(f => ({ ...f, name: result.pn }))
    setCheckingQr(true)
    try {
      const r = await api.lookupShop({ upi_id: result.pa })
      setStep(r.registered ? 'existing' : 'details')
    } catch {
      setStep('details') // lookup is a convenience; creating still works
    } finally {
      setCheckingQr(false)
    }
  }

  const handleUpload = () => {
    // Create a file input and read the image
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'image/*'
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (!file) return
      const img = new Image()
      const url = URL.createObjectURL(file)
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas')
          canvas.width = img.width
          canvas.height = img.height
          const ctx = canvas.getContext('2d')
          if (!ctx) return
          ctx.drawImage(img, 0, 0)
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
          const code = jsQR(imageData.data, imageData.width, imageData.height)
          if (code) {
            const parsed = parseUpiQr(code.data)
            if (parsed) {
              handleScanned(parsed)
              return
            }
          }
          // If QR not found, go to manual
          setUseManual(true)
        } catch {
          setUseManual(true)
        } finally {
          URL.revokeObjectURL(url)
        }
      }
      img.onerror = () => {
        URL.revokeObjectURL(url)
        setUseManual(true)
      }
      img.src = url
    }
    input.click()
  }

  const handleCreate = async () => {
    if (!form.rewardText.trim()) {
      setCreateError('Enter your reward for regulars.')
      return
    }
    if (!location) {
      setCreateError('Set your shop location first.')
      return
    }
    if (!/^[6-9]\d{9}$/.test(form.whatsappPhone)) {
      setCreateError('Enter a valid 10-digit WhatsApp number. You will use it to open your shop on another phone or laptop.')
      return
    }
    setCreateError(null)
    setIsCreating(true)
    try {
      const res = await api.onboard({
        upi_id: scanned?.pa,
        upi_name: scanned?.pn || undefined,
        name: form.name.trim(),
        category: form.category,
        lat: location.lat,
        lon: location.lon,
        reward_text: form.rewardText.trim(),
        reward_after: form.rewardAfter,
        whatsapp_phone: form.whatsappPhone,
        lane_opt_in: form.laneOptIn,
      })
      tokens.setMerchant(res.merchant_token)
      setCreated({ joinUrl: res.join_url, merchantToken: res.merchant_token, shopName: res.shop.name })
      setStep('ready')
    } catch (e) {
      setCreateError(e instanceof Error ? e.message : 'Could not create the shop. Try again.')
    } finally {
      setIsCreating(false)
    }
  }

  if (step === 'ready' && created) {
    return (
      <ReadyStep
        shopName={created.shopName}
        joinUrl={created.joinUrl}
        merchantToken={created.merchantToken}
        onDashboard={() => router.push('/merchant')}
      />
    )
  }

  if (step === 'existing' && scanned) {
    return (
      <main className="min-h-screen bg-paper flex flex-col max-w-[480px] mx-auto">
        <div className="flex flex-col px-6 pt-7 pb-6 gap-5">
          <div>
            <PhirAanaLogo size="xs" />
            <h1 className="text-ink font-bold text-[28px] leading-[36px] tracking-tight mt-2">Welcome back</h1>
            <p className="text-muted text-sm mt-1">
              This QR ({scanned.maskedPa}) already has a shop on Phir Aana. Type its WhatsApp number to open your dashboard.
            </p>
          </div>
          <MerchantSignIn upiId={scanned.pa} onCreateNew={() => setStep('details')} />
          <button onClick={() => { setScanned(null); setStep('scan') }} className="text-muted text-sm underline text-center min-h-[40px]">
            Scan a different QR
          </button>
        </div>
      </main>
    )
  }

  if (step === 'details') {
    return (
      <main className="min-h-screen bg-paper flex flex-col max-w-[480px] mx-auto">
        <div className="flex flex-col px-6 pt-7 pb-6 gap-5">
          {/* Header */}
          <div>
            <PhirAanaLogo size="xs" />
            <h1 className="text-ink font-bold text-[28px] leading-[36px] tracking-tight mt-2">
              Check your shop details
            </h1>
            {scanned && (
              <p className="text-teal text-sm mt-1">
                Found: {form.name} · {scanned.maskedPa}
              </p>
            )}
          </div>

          {/* Form */}
          <div className="flex flex-col gap-3">
            {/* Shop name */}
            <div>
              <label className="text-muted text-xs font-medium block mb-1">Shop name</label>
              <input
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                placeholder="Sharma Tea Stall"
                className="w-full h-14 bg-card border-2 border-warmBorder rounded-card px-4 text-ink text-base focus:border-ink focus:outline-none font-medium"
              />
              <p className="text-muted text-xs mt-1">Use the name customers know you by</p>
            </div>

            {/* Category */}
            <div>
              <label className="text-muted text-xs font-medium block mb-1">Category</label>
              <div className="flex flex-wrap gap-2">
                {config.categories.map(cat => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setForm(f => ({ ...f, category: cat }))}
                    className={`h-9 px-4 rounded-chip text-sm font-bold border-2 capitalize transition-colors ${
                      form.category === cat ? 'bg-amber text-ink border-ink' : 'bg-card text-ink border-warmBorder'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              {form.category === 'kirana' && (
                <p className="text-amber text-xs mt-2 font-medium">
                  Shops people visit every day get less from reminders. Still want to try?
                </p>
              )}
            </div>

            {/* Location */}
            <div>
              <label className="text-muted text-xs font-medium block mb-1">Shop location</label>
              <LocationPicker value={location} onChange={setLocation} />
            </div>

            {/* WhatsApp number */}
            <div>
              <label className="text-muted text-xs font-medium block mb-1">WhatsApp number (you open your shop with it later)</label>
              <div className="flex items-center bg-card border-2 border-warmBorder rounded-card px-4 h-14 gap-2">
                <span className="text-ink font-bold">+91</span>
                <input
                  value={form.whatsappPhone}
                  onChange={e => setForm(f => ({ ...f, whatsappPhone: e.target.value.replace(/\D/g, '').slice(0, 10) }))}
                  placeholder="98XXX XXX10"
                  type="tel"
                  inputMode="numeric"
                  className="flex-1 bg-transparent border-0 text-ink text-base font-medium focus:outline-none"
                />
              </div>
            </div>

            {/* Reward */}
            <div>
              <label className="text-muted text-xs font-medium block mb-1">Reward for regulars</label>
              <input
                value={form.rewardText}
                onChange={e => setForm(f => ({ ...f, rewardText: e.target.value }))}
                placeholder="Free chai on the 5th visit"
                className="w-full h-14 bg-card border-2 border-warmBorder rounded-card px-4 text-ink text-base focus:border-ink focus:outline-none font-medium"
              />
              {/* Stamp count stepper */}
              <div className="flex items-center gap-3 mt-2">
                <span className="text-muted text-sm">After</span>
                <button
                  type="button"
                  onClick={() => setForm(f => ({ ...f, rewardAfter: Math.max(config.stamps.rewardAfterMin, f.rewardAfter - 1) }))}
                  className="w-9 h-9 rounded-card border-2 border-warmBorder bg-card text-ink font-bold text-lg"
                >−</button>
                <span className="text-ink font-bold text-lg w-6 text-center">{form.rewardAfter}</span>
                <button
                  type="button"
                  onClick={() => setForm(f => ({ ...f, rewardAfter: Math.min(config.stamps.rewardAfterMax, f.rewardAfter + 1) }))}
                  className="w-9 h-9 rounded-card border-2 border-warmBorder bg-card text-ink font-bold text-lg"
                >+</button>
                <span className="text-muted text-sm">stamps</span>
              </div>
            </div>

            {/* Lane opt-in */}
            <div
              className="bg-card border-2 border-warmBorder rounded-card p-3.5 flex items-start gap-3 cursor-pointer"
              onClick={() => setForm(f => ({ ...f, laneOptIn: !f.laneOptIn }))}
            >
              <div className={`w-[22px] h-[22px] rounded-[4px] border-2 flex items-center justify-center shrink-0 mt-0.5 ${form.laneOptIn ? 'bg-teal border-teal' : 'bg-card border-warmBorder'}`}>
                {form.laneOptIn && (
                  <svg className="w-3.5 h-3.5 text-card" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </div>
              <div>
                <p className="text-ink font-bold text-sm">Show my shop on the lane map to nearby shoppers</p>
                <p className="text-muted text-xs mt-0.5">Shop name and location only</p>
              </div>
            </div>
          </div>

          <p className="text-muted text-xs -mb-2">
            Your WhatsApp number opens your shop on another phone or laptop, and powers the &ldquo;Message the shop&rdquo; button on your customers&apos; shop card.
          </p>
          {createError && (
            <p className="text-danger text-sm" role="alert">
              {createError}
            </p>
          )}
          <PrimaryButton onClick={handleCreate} disabled={!form.name.trim() || !form.rewardText.trim() || !location || form.whatsappPhone.length !== 10 || isCreating}>
            {isCreating ? 'Creating…' : 'Create my shop'}
          </PrimaryButton>
        </div>
      </main>
    )
  }

  // Step: scan
  return (
    <main className="min-h-screen bg-paper flex flex-col max-w-[480px] mx-auto">
      <div className="flex flex-col px-4 pt-6 pb-6 gap-5 flex-1 justify-between">
        {/* Header */}
        <div>
          <PhirAanaLogo size="xs" />
          <h1 className="text-ink font-bold text-[28px] leading-[36px] tracking-tight mt-2">
            Scan your Paytm QR
          </h1>
          <p className="text-muted text-sm leading-snug mt-1">
            Hold your shop&apos;s payment QR inside the frame. We only read your shop name and UPI ID.
          </p>
        </div>

        {checkingQr && (
          <p className="text-teal text-sm font-bold" role="status">
            Checking your QR…
          </p>
        )}

        {/* Camera or manual */}
        {useManual ? (
          <div className="flex flex-col gap-3">
            <div className="bg-card border-2 border-warmBorder rounded-card px-4 py-3">
              <label className="text-muted text-xs font-medium block mb-1">UPI ID (for example shop@upi)</label>
              <input
                value={manualPa}
                onChange={e => setManualPa(e.target.value)}
                placeholder="shop@upi"
                className="w-full bg-transparent border-0 text-ink text-base font-medium focus:outline-none"
              />
            </div>
            <div className="bg-card border-2 border-warmBorder rounded-card px-4 py-3">
              <label className="text-muted text-xs font-medium block mb-1">Shop name</label>
              <input
                value={manualPn}
                onChange={e => setManualPn(e.target.value)}
                placeholder="Sharma Tea Stall"
                className="w-full bg-transparent border-0 text-ink text-base font-medium focus:outline-none"
              />
            </div>
            <PrimaryButton
              onClick={() => {
                if (isValidUpiId(manualPa) && manualPn.trim()) {
                  handleScanned({ pa: manualPa.trim(), pn: manualPn.trim(), maskedPa: maskUpiId(manualPa.trim()) })
                }
              }}
              disabled={!isValidUpiId(manualPa) || !manualPn.trim() || checkingQr}
            >
              {checkingQr ? 'Checking…' : 'Continue'}
            </PrimaryButton>
            <button onClick={() => setUseManual(false)} className="text-muted text-sm underline text-center">
              Try camera scan instead
            </button>
          </div>
        ) : (
          <CameraScanner onScanned={handleScanned} />
        )}

        {/* Fallback buttons */}
        {!useManual && (
          <div className="flex flex-col items-center gap-3 mt-auto">
            <button
              onClick={handleUpload}
              className="w-full h-14 bg-card text-ink font-bold text-base rounded-btn border-2 border-ink flex items-center justify-center"
              style={{ boxShadow: '4px 4px 0px #121c2d' }}
            >
              Upload a photo of the QR
            </button>
            <button onClick={() => setUseManual(true)} className="text-muted text-sm underline">
              Type details instead
            </button>
            <Link href="/merchant/enter" className="text-muted text-xs underline min-h-[32px]">
              I already have a shop
            </Link>
          </div>
        )}
      </div>
    </main>
  )
}


function ReadyStep({
  shopName,
  joinUrl,
  merchantToken,
  onDashboard,
}: {
  shopName: string
  joinUrl: string
  merchantToken: string
  onDashboard: () => void
}) {
  const [copied, setCopied] = useState(false)
  // The token rides in the URL fragment, which browsers never send to a server.
  const laptopLink = `${window.location.origin}/merchant/enter#${merchantToken}`

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(laptopLink)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {}
  }

  return (
    <main className="min-h-screen bg-paper flex flex-col max-w-[480px] mx-auto">
      <div className="flex flex-col px-4 pt-6 pb-6">
        <PhirAanaLogo size="xs" />
        <div
          className="relative bg-card border-2 border-warmBorder rounded-card p-6 flex flex-col items-center text-center my-4"
          style={{ boxShadow: '4px 4px 0px rgba(16, 26, 43, 0.08)' }}
        >
          <div
            className="p-3.5 bg-card border-2 border-ink rounded-xl flex items-center justify-center mb-4"
            style={{ boxShadow: '3px 3px 0px rgba(16, 26, 43, 0.1)' }}
          >
            <JoinQr url={joinUrl} />
          </div>
          <p className="text-ink font-bold text-base tracking-tight">Scan after you pay to collect a stamp</p>
          <h2 className="text-ink font-bold text-[22px] leading-[28px] mt-1">{shopName}</h2>
          <p className="text-muted text-xs font-mono mt-2 break-all">{joinUrl}</p>
        </div>

        <p className="text-muted text-[13px] text-center mb-4">Put this next to your Paytm QR.</p>

        <div className="flex flex-col gap-2.5">
          <a
            href={`https://wa.me/?text=${encodeURIComponent(`Collect a stamp at ${shopName} on Phir Aana: ${joinUrl}`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full h-14 bg-ink text-card font-bold text-base rounded-btn flex items-center justify-center gap-2"
            style={{ boxShadow: '3px 3px 0px rgba(16, 26, 43, 0.15)' }}
          >
            Share on WhatsApp
          </a>
          <Link
            href="/merchant/qr"
            className="w-full h-[52px] bg-card text-ink font-bold text-base rounded-btn border-2 border-ink flex items-center justify-center gap-2"
          >
            Print poster
          </Link>
          <button onClick={onDashboard} className="text-muted text-[15px] font-bold underline text-center py-2 min-h-[48px]">
            Open my dashboard
          </button>
          <div className="bg-paper border-2 border-warmBorder rounded-card p-3 mt-1">
            <p className="text-muted text-xs font-medium mb-2">Open on my laptop (keep this link private: it opens your dashboard):</p>
            <p className="text-ink text-xs font-mono break-all mb-2">{laptopLink}</p>
            <button onClick={handleCopy} className="text-teal text-xs font-bold underline min-h-[32px]">
              {copied ? 'Copied!' : 'Copy link'}
            </button>
          </div>
        </div>
      </div>
    </main>
  )
}
