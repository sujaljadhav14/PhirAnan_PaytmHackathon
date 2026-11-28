'use client'
import React, { useEffect, useState } from 'react'
import { Printer, Coffee, UserPlus } from 'lucide-react'
import { Ribbon } from '@/src/components/Ribbon'
import { PhirAanaLogo } from '@/src/components/PhirAanaLogo'
import { getDashboardData } from '@/src/lib/data'

export default function MerchantQrPage() {
  const { shop } = getDashboardData()
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null)
  const [joinUrl, setJoinUrl] = useState('')

  useEffect(() => {
    const url = `${window.location.origin}/j/${shop.code}`
    setJoinUrl(url)
    import('qrcode').then((QRCode) => {
      QRCode.toDataURL(url, {
        width: 280,
        margin: 2,
        color: { dark: '#101A2B', light: '#FCFAF5' },
      }).then(setQrDataUrl)
    })
  }, [shop.code])

  return (
    <div className="min-h-screen bg-paper lg:bg-primary-container flex flex-col">
      <div className="print:hidden">
        <Ribbon />
      </div>

      {/* Mobile / Print A5 Poster View (< 1024px) */}
      <main className="lg:hidden flex-1 flex flex-col items-center justify-center px-6 py-8 max-w-[480px] mx-auto w-full">
        <div
          className="w-full bg-card border-2 border-warmBorder rounded-[24px] p-8 flex flex-col items-center text-center"
          style={{ boxShadow: '6px 6px 0px rgba(16, 26, 43, 0.14)' }}
        >
          <div className="mb-4">
            <PhirAanaLogo size="sm" />
          </div>

          <div className="p-3 bg-card border-2 border-ink rounded-xl mb-5">
            {qrDataUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={qrDataUrl} alt={`Join QR for ${shop.name}`} className="w-52 h-52" />
            ) : (
              <div className="w-52 h-52 bg-paper animate-pulse rounded" />
            )}
          </div>

          <h1 className="text-ink font-bold text-2xl mb-1">{shop.name}</h1>
          <p className="text-ink font-bold text-base mb-2">
            Scan after you pay to collect a stamp
          </p>
          <p className="text-muted text-sm">{shop.rewardText}</p>
          {joinUrl && (
            <p className="text-muted text-xs mt-3 font-mono break-all">{joinUrl}</p>
          )}
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="print:hidden mt-5 w-full h-14 bg-ink text-card font-bold text-base rounded-btn flex items-center justify-center gap-2 cursor-pointer"
          style={{ boxShadow: '3px 3px 0px rgba(16, 26, 43, 0.15)' }}
        >
          <Printer className="w-5 h-5" />
          <span>Print poster</span>
        </button>
      </main>

      {/* Desktop Projector View (>= 1024px) — Screen 11 */}
      <main className="hidden lg:flex flex-1 flex-col justify-between p-10 xl:p-12 text-card">
        <div className="grid grid-cols-12 gap-10 items-center flex-1 my-auto">
          {/* Left Column: Giant QR Card */}
          <div className="col-span-6 flex justify-center items-center">
            <div
              className="w-full max-w-md bg-card text-ink rounded-[24px] p-9 flex flex-col items-center text-center"
              style={{ boxShadow: '6px 6px 0px rgba(0, 0, 0, 0.35)' }}
            >
              <div className="w-12 h-1.5 rounded-full bg-surface-dim mb-6" />

              <div className="p-4 bg-card border-2 border-ink rounded-xl flex items-center justify-center">
                {qrDataUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={qrDataUrl} alt={`Join QR for ${shop.name}`} className="w-64 h-64" />
                ) : (
                  <div className="w-64 h-64 bg-paper animate-pulse rounded" />
                )}
              </div>

              <h3 className="text-[20px] leading-[28px] font-bold text-ink mt-6">
                Scan after you pay to collect a stamp
              </h3>
              <p className="text-[24px] leading-[32px] font-bold text-ink mt-2">
                {shop.name}
              </p>

              <div className="flex items-center gap-2 mt-5 py-1.5 px-4 rounded-full bg-surface-container">
                <span className="w-2 h-2 rounded-full bg-amber" />
                <span className="text-xs text-muted font-medium">{shop.rewardText}</span>
              </div>
            </div>
          </div>

          {/* Right Column: Counter + Live List */}
          <div className="col-span-6 flex flex-col justify-center px-6">
            <div className="flex items-baseline mb-4">
              <span className="text-[96px] leading-none font-bold text-amber tracking-tight">
                12
              </span>
              <span className="text-[24px] text-card font-bold ml-4">stamps today</span>
            </div>

            <div className="flex flex-col mt-6 gap-4">
              {/* Row 1 */}
              <div
                className="flex items-center justify-between p-5 rounded-2xl bg-card text-ink"
                style={{ boxShadow: '4px 4px 0px #F2A33A' }}
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-amber text-ink flex items-center justify-center">
                    <Coffee className="w-6 h-6" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[20px] font-bold text-ink">Priya just joined</span>
                    <span className="text-sm text-muted">Stamp claimed</span>
                  </div>
                </div>
                <span className="px-3.5 py-1.5 rounded-lg bg-amber text-ink text-xs font-bold uppercase tracking-wider">
                  JUST NOW
                </span>
              </div>

              {/* Row 2 */}
              <div className="flex items-center justify-between p-5 rounded-2xl bg-card/10 text-card border border-card/20">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-card/15 text-card flex items-center justify-center">
                    <UserPlus className="w-6 h-6" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[18px] font-bold text-card">Rahul just joined</span>
                    <span className="text-sm text-card/70">Stamp claimed</span>
                  </div>
                </div>
                <span className="text-xs text-card/70 font-semibold">2m ago</span>
              </div>
            </div>
          </div>
        </div>

        <footer className="flex items-center justify-between pt-4">
          <span className="text-xs text-card/60">Concept screen with sample data</span>
        </footer>
      </main>
    </div>
  )
}
