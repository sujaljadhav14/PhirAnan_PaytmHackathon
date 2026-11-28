'use client'
import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import dynamic from 'next/dynamic'
import { CameraScanner } from '@/src/components/CameraScanner'
import { PhirAanaLogo } from '@/src/components/PhirAanaLogo'
import { Ribbon } from '@/src/components/Ribbon'
import { PrimaryButton, SecondaryButton } from '@/src/components/Button'
import type { ParsedUpiQr } from '@/src/lib/qr'
import { parseUpiQr, maskUpiId, isValidUpiId } from '@/src/lib/qr'
import { config } from '@/src/config'

type Step = 'scan' | 'details' | 'ready'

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
    rewardText: 'Free chai on the 5th visit',
    rewardAfter: 5,
    laneOptIn: true,
  })
  const [isCreating, setIsCreating] = useState(false)

  const handleScanned = (result: ParsedUpiQr) => {
    setScanned(result)
    setForm(f => ({ ...f, name: result.pn }))
    setStep('details')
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
      img.onload = async () => {
        const canvas = document.createElement('canvas')
        canvas.width = img.width
        canvas.height = img.height
        const ctx = canvas.getContext('2d')
        if (!ctx) return
        ctx.drawImage(img, 0, 0)
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
        const jsQR = (await import('jsqr')).default
        const code = jsQR(imageData.data, imageData.width, imageData.height)
        URL.revokeObjectURL(url)
        if (code) {
          const parsed = parseUpiQr(code.data)
          if (parsed) {
            handleScanned(parsed)
            return
          }
        }
        // If QR not found, go to manual
        setUseManual(true)
      }
      img.src = url
    }
    input.click()
  }

  const handleCreate = async () => {
    setIsCreating(true)
    await new Promise(r => setTimeout(r, 800))
    setIsCreating(false)
    setStep('ready')
  }

  if (step === 'ready') {
    return <ReadyStep shopName={form.name} onDashboard={() => router.push('/merchant')} />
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

            {/* WhatsApp number */}
            <div>
              <label className="text-muted text-xs font-medium block mb-1">WhatsApp number</label>
              <div className="flex items-center bg-card border-2 border-warmBorder rounded-card px-4 h-14 gap-2">
                <span className="text-ink font-bold">+91</span>
                <input
                  value={form.whatsappPhone}
                  onChange={e => setForm(f => ({ ...f, whatsappPhone: e.target.value.replace(/\D/g, '').slice(0, 10) }))}
                  placeholder="98765 43210"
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

          <PrimaryButton onClick={handleCreate} disabled={!form.name || isCreating}>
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
                  setScanned({ pa: manualPa.trim(), pn: manualPn.trim(), maskedPa: maskUpiId(manualPa.trim()) })
                  setForm(f => ({ ...f, name: manualPn }))
                  setStep('details')
                }
              }}
              disabled={!isValidUpiId(manualPa) || !manualPn.trim()}
            >
              Continue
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
            <p className="text-muted text-xs text-center">Concept screen with sample data</p>
          </div>
        )}
      </div>
    </main>
  )
}

function ReadyStep({ shopName, onDashboard }: { shopName: string; onDashboard: () => void }) {
  const [copied, setCopied] = useState(false)
  const joinUrl = `${typeof window !== 'undefined' ? window.location.origin : ''}/j/SHARMA`
  const laptopLink = `${typeof window !== 'undefined' ? window.location.origin : ''}/merchant/enter#mock-merchant-token`

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(laptopLink)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {}
  }

  return (
    <main className="min-h-screen bg-paper flex flex-col max-w-[480px] mx-auto">
      {/* Phase 1: the shop is not saved yet and the join link uses the sample shop code */}
      <Ribbon />
      <div className="flex flex-col px-4 pt-6 pb-6">
      <PhirAanaLogo size="xs" />
      <div
        className="relative bg-card border-2 border-warmBorder rounded-card p-6 flex flex-col items-center text-center my-4"
        style={{ boxShadow: '4px 4px 0px rgba(16, 26, 43, 0.08)' }}
      >
        {/* Corner dots */}
        <div className="absolute top-3 left-3 w-2 h-2 rounded-full bg-paper" />
        <div className="absolute top-3 right-3 w-2 h-2 rounded-full bg-paper" />
        <div className="absolute bottom-3 left-3 w-2 h-2 rounded-full bg-paper" />
        <div className="absolute bottom-3 right-3 w-2 h-2 rounded-full bg-paper" />

        {/* QR Code placeholder — real qrcode library */}
        <div
          className="p-3.5 bg-card border-2 border-ink rounded-xl flex items-center justify-center mb-4"
          style={{ boxShadow: '3px 3px 0px rgba(16, 26, 43, 0.1)' }}
        >
          <QrCodePlaceholder />
        </div>

        <p className="text-ink font-bold text-base tracking-tight">Scan after you pay to collect a stamp</p>
        <h2 className="text-ink font-bold text-[22px] leading-[28px] mt-1">{shopName || 'Your Shop'}</h2>
      </div>

      <p className="text-muted text-[13px] text-center mb-4">Put this next to your Paytm QR.</p>

      <div className="flex flex-col gap-2.5">
        <a
          href={`https://wa.me/?text=${encodeURIComponent(`Join my loyalty programme: ${joinUrl}`)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full h-14 bg-ink text-card font-bold text-base rounded-btn flex items-center justify-center gap-2"
          style={{ boxShadow: '3px 3px 0px rgba(16, 26, 43, 0.15)' }}
        >
          Share on WhatsApp
        </a>
        <button
          onClick={() => window.print()}
          className="w-full h-[52px] bg-card text-ink font-bold text-base rounded-btn border-2 border-ink flex items-center justify-center gap-2"
        >
          Print poster
        </button>
        <button onClick={onDashboard} className="text-muted text-[15px] font-bold underline text-center py-2">
          Open my dashboard
        </button>
        <div className="bg-paper border-2 border-warmBorder rounded-card p-3 mt-1">
          <p className="text-muted text-xs font-medium mb-2">Open on my laptop:</p>
          <p className="text-ink text-xs font-mono break-all mb-2">{laptopLink}</p>
          <button onClick={handleCopy} className="text-teal text-xs font-bold underline">
            {copied ? 'Copied!' : 'Copy link'}
          </button>
        </div>
        <p className="text-muted text-xs text-center">Concept screen with sample data</p>
      </div>
      </div>
    </main>
  )
}

function QrCodePlaceholder() {
  const [dataUrl, setDataUrl] = React.useState<string | null>(null)
  React.useEffect(() => {
    const url = `${window.location.origin}/j/SHARMA`
    import('qrcode').then((QRCode) => {
      QRCode.toDataURL(url, {
        width: 172,
        margin: 1,
        color: { dark: '#101A2B', light: '#FCFAF5' },
      }).then(setDataUrl)
    })
  }, [])

  if (!dataUrl) {
    return <div className="w-[172px] h-[172px] bg-paper animate-pulse rounded" />
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={dataUrl} alt="Shop join QR code" width={172} height={172} />
}
