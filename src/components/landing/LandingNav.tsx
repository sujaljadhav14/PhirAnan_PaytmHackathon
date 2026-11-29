'use client'
import React, { useState } from 'react'
import Link from 'next/link'
import { Menu, X } from 'lucide-react'
import { PhirAanaLogo } from '@/src/components/PhirAanaLogo'

const LINKS = [
  { href: '#journeys', label: 'Journeys' },
  { href: '#how-it-works', label: 'How it works' },
  { href: '#local-quest', label: 'Local quest' },
  { href: '#merchants', label: 'For merchants' },
]

export function LandingNav() {
  const [open, setOpen] = useState(false)

  return (
    <header className="sticky top-0 z-40 bg-paper border-b-2 border-warmBorder">
      <div className="max-w-[1180px] mx-auto px-6 md:px-10 h-20 flex items-center justify-between">
        <Link href="/" aria-label="Phir Aana home">
          <PhirAanaLogo size="md" />
        </Link>

        <nav aria-label="Landing sections" className="hidden md:flex items-center gap-8">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} className="text-sm font-medium text-muted hover:text-ink transition-colors">
              {l.label}
            </a>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-4">
          <Link href="/merchant/new" className="text-sm font-bold text-ink hover:underline underline-offset-4 px-2 py-2">
            I&apos;m a shop owner
          </Link>
          <Link href="/lane" className="px-4 h-11 inline-flex items-center rounded-btn text-sm font-bold text-ink bg-amber border-2 border-ink shadow-btn">
            Explore
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="md:hidden w-12 h-12 flex items-center justify-center rounded-btn text-ink border-2 border-warmBorder bg-card"
          aria-expanded={open}
          aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
        >
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {open && (
        <div className="md:hidden bg-paper border-t-2 border-warmBorder px-6 pb-6 pt-2 flex flex-col gap-1">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="py-3 text-base font-medium text-ink">
              {l.label}
            </a>
          ))}
          <div className="pt-2 flex flex-col gap-2.5">
            <Link
              href="/lane"
              onClick={() => setOpen(false)}
              className="w-full h-14 rounded-btn flex items-center justify-center font-bold text-ink bg-amber border-2 border-ink shadow-btn"
            >
              Explore your neighbourhood
            </Link>
            <Link
              href="/merchant/new"
              onClick={() => setOpen(false)}
              className="w-full h-14 rounded-btn flex items-center justify-center font-bold text-ink bg-card border-2 border-ink"
            >
              I&apos;m a shop owner
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}
