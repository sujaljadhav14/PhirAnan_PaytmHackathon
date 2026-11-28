'use client'
import React, { useState } from 'react'
import Link from 'next/link'
import { Menu, X } from 'lucide-react'
import { PhirAanaLogo } from '@/src/components/PhirAanaLogo'

export function LandingNav() {
  const [open, setOpen] = useState(false)

  return (
    <header className="sticky top-0 z-40 bg-alex-surface-lowest/80 backdrop-blur-[20px]">
      <div className="max-w-[1180px] mx-auto px-6 md:px-10 h-20 flex items-center justify-between">
        <Link
          href="/"
          className="focus-visible:outline-alex-ink"
          aria-label="Phir Aana home"
        >
          <PhirAanaLogo size="md" />
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Landing sections" className="hidden md:flex items-center gap-8">
          <a
            href="#journeys"
            className="font-inter text-sm font-medium text-alex-muted hover:text-alex-ink transition-colors"
          >
            Journeys
          </a>
          <a
            href="#how-it-works"
            className="font-inter text-sm font-medium text-alex-muted hover:text-alex-ink transition-colors"
          >
            How it works
          </a>
          <a
            href="#local-quest"
            className="font-inter text-sm font-medium text-alex-muted hover:text-alex-ink transition-colors"
          >
            Local quest
          </a>
          <a
            href="#merchants"
            className="font-inter text-sm font-medium text-alex-muted hover:text-alex-ink transition-colors"
          >
            For merchants
          </a>
        </nav>

        <div className="hidden md:flex items-center gap-4">
          <Link
            href="/merchant/new"
            className="font-inter text-sm font-medium text-alex-ink hover:underline underline-offset-4 px-2 py-2"
          >
            I&apos;m a shop owner
          </Link>
          <Link
            href="/lane"
            className="px-4 py-2.5 rounded-lg text-sm font-inter font-semibold text-alex-ink bg-gradient-to-br from-alex-primary to-alex-primary-container hover:opacity-95 transition-opacity"
          >
            Explore
          </Link>
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="md:hidden w-12 h-12 flex items-center justify-center rounded-lg text-alex-ink hover:bg-alex-surface-high transition-colors"
          aria-expanded={open}
          aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
        >
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile drawer */}
      {open && (
        <div className="md:hidden bg-alex-surface-lowest/95 backdrop-blur-[20px] px-6 pb-6 pt-2 flex flex-col gap-3">
          <a
            href="#journeys"
            onClick={() => setOpen(false)}
            className="py-2.5 font-inter text-base font-medium text-alex-ink"
          >
            Journeys
          </a>
          <a
            href="#how-it-works"
            onClick={() => setOpen(false)}
            className="py-2.5 font-inter text-base font-medium text-alex-ink"
          >
            How it works
          </a>
          <a
            href="#local-quest"
            onClick={() => setOpen(false)}
            className="py-2.5 font-inter text-base font-medium text-alex-ink"
          >
            Local quest
          </a>
          <a
            href="#merchants"
            onClick={() => setOpen(false)}
            className="py-2.5 font-inter text-base font-medium text-alex-ink"
          >
            For merchants
          </a>
          <div className="pt-2 flex flex-col gap-2.5">
            <Link
              href="/lane"
              onClick={() => setOpen(false)}
              className="w-full py-3 rounded-lg text-center font-inter font-semibold text-sm text-alex-ink bg-gradient-to-br from-alex-primary to-alex-primary-container"
            >
              Explore your neighbourhood
            </Link>
            <Link
              href="/merchant/new"
              onClick={() => setOpen(false)}
              className="w-full py-3 rounded-lg text-center font-inter font-semibold text-sm text-alex-ink bg-alex-surface-high"
            >
              I&apos;m a shop owner
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}
