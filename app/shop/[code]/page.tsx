'use client'
import React from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { Ribbon } from '@/src/components/Ribbon'
import { ShopAvatar } from '@/src/components/ShopAvatar'
import { Pill } from '@/src/components/Chip'
import { EmptyState } from '@/src/components/States'
import { getShopCard } from '@/src/lib/data'
import { buildWaUrl } from '@/src/lib/wa'

export default function ShopCardPage() {
  const params = useParams()
  const router = useRouter()
  const code = params.code as string

  // Phase 1: mock data via data.ts
  const card = getShopCard(code)

  if (!card) {
    return (
      <main className="min-h-screen bg-paper flex flex-col max-w-[480px] mx-auto">
        <Ribbon />
        <div className="flex-1 flex items-center justify-center px-6">
          <EmptyState
            title="Shop not found"
            description="This shop is not on your lane. Open your lane map to see the shops you have collected."
            action={
              <Link href="/lane" className="text-teal font-bold underline">
                Open my lane
              </Link>
            }
          />
        </div>
      </main>
    )
  }

  // Mock mode: no phone number in the link, so a tap never opens a stranger's chat.
  // Phase 3: the API returns whatsapp_url built from the shop's own number.
  const waUrl = buildWaUrl(null, `Hi ${card.shop.name}! I found you on Phir Aana.`)

  return (
    <main className="min-h-screen bg-paper flex flex-col max-w-[480px] mx-auto">
      <Ribbon />

      {/* Mini map header — illustrated block */}
      <div className="relative w-full h-32 bg-paper overflow-hidden" aria-hidden="true">
        <div style={{ perspective: '500px', width: '100%', height: '100%', position: 'absolute', inset: 0 }}>
          <div style={{ width: '450px', height: '300px', position: 'absolute', top: '-80px', left: '-50px', transform: 'rotateX(50deg) rotateZ(-10deg)', transformOrigin: 'center center' }}>
            <div className="absolute top-2 left-6 w-28 h-20 rounded-xl bg-mapBlock" style={{ boxShadow: '5px 7px 0px #D2C7AE' }} />
            <div className="absolute top-2 left-40 w-36 h-20 rounded-xl bg-mapBlock" style={{ boxShadow: '5px 7px 0px #D2C7AE' }} />
            <div className="absolute top-28 left-4 w-32 h-28 rounded-xl bg-mapBlock" style={{ boxShadow: '5px 7px 0px #D2C7AE' }} />
            <div className="absolute top-28 left-40 w-40 h-28 rounded-xl bg-mapPark" style={{ boxShadow: '5px 7px 0px #D2C7AE' }} />
            <div style={{ position: 'absolute', top: '100px', left: '90px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '9999px', background: '#F2A33A', border: '3px solid #FCFAF5', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 10px rgba(16,26,43,0.18)' }}>
                <span style={{ color: '#101A2B', fontWeight: 700, fontSize: '16px' }}>{card.shop.name[0]}</span>
              </div>
            </div>
          </div>
        </div>
        {/* Soft map fades (the only gradients allowed by the spec) */}
        <div className="absolute top-0 inset-x-0 h-10 pointer-events-none z-10" style={{ background: 'linear-gradient(to bottom, #F7F4EC, transparent)' }} />
        <div className="absolute bottom-0 inset-x-0 h-10 pointer-events-none z-10" style={{ background: 'linear-gradient(to top, #F7F4EC, transparent)' }} />
      </div>

      <div className="flex flex-col px-6 pb-6 gap-4">
        <div className="flex items-center gap-3.5 mt-2">
          <ShopAvatar name={card.shop.name} />
          <div>
            <h1 className="text-ink font-bold text-[22px] leading-tight tracking-tight">{card.shop.name}</h1>
            <p className="text-muted text-sm">
              {card.shop.lane.name} · {card.distanceM} m away
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Pill label={`${card.visits} visit${card.visits !== 1 ? 's' : ''}`} variant="amber" />
          <Pill
            label={`Last visit ${card.lastVisitDays} day${card.lastVisitDays !== 1 ? 's' : ''} ago`}
            variant="muted"
          />
        </div>

        {card.latestMessage && (
          <div
            className="bg-card border-2 border-warmBorder rounded-card p-4"
            style={{ boxShadow: '4px 4px 0px rgba(16, 26, 43, 0.06)' }}
          >
            <span className="text-teal text-xs font-bold uppercase tracking-[2px] block mb-2">LATEST FROM THE SHOP</span>
            <p className="text-ink text-sm font-medium leading-snug mb-1">{card.latestMessage.text}</p>
            <p className="text-muted text-xs">In English: {card.latestMessage.englishGloss}</p>
          </div>
        )}

        <div className="flex flex-col gap-3 mt-2">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full h-14 bg-ink text-card font-bold text-base rounded-btn flex items-center justify-center gap-2"
            style={{ boxShadow: '3px 3px 0px rgba(16, 26, 43, 0.15)' }}
          >
            Message the shop on WhatsApp
          </a>
          <a
            href={card.directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full h-14 bg-card text-ink font-bold text-base rounded-btn border-2 border-ink flex items-center justify-center gap-2"
          >
            Get directions
          </a>
          {card.canStopMessages && (
            <button
              onClick={() => router.push('/x/mock-token')}
              className="text-muted text-sm underline text-center py-3 min-h-[48px]"
            >
              Stop messages from this shop
            </button>
          )}
        </div>

        <p className="text-muted text-[11px] text-center">Concept screen with sample data</p>
      </div>
    </main>
  )
}
