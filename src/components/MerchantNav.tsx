'use client'
import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { PhirAanaLogo } from './PhirAanaLogo'
import { api, tokens } from '@/src/lib/api'

const TABS = [
  {
    label: 'Today',
    href: '/merchant',
    icon: (
      <svg className="w-[22px] h-[22px] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <rect x="3" y="4" width="18" height="18" rx="2" strokeWidth="2"/>
        <path d="M16 2v4M8 2v4M3 10h18" strokeWidth="2" strokeLinecap="round"/>
        <circle cx="8" cy="16" r="1" fill="currentColor"/>
      </svg>
    ),
  },
  {
    label: 'Plan',
    href: '/merchant/plan',
    icon: (
      <svg className="w-[22px] h-[22px] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2" strokeWidth="2" strokeLinecap="round"/>
        <rect x="9" y="3" width="6" height="4" rx="1" strokeWidth="2"/>
        <path d="M9 12h6M9 16h4" strokeWidth="2" strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    label: 'Customers',
    href: '/merchant/customers',
    icon: (
      <svg className="w-[22px] h-[22px] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" strokeWidth="2" strokeLinecap="round"/>
        <circle cx="9" cy="7" r="4" strokeWidth="2"/>
        <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" strokeWidth="2" strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    label: 'Scoreboard',
    href: '/merchant/scoreboard',
    icon: (
      <svg className="w-[22px] h-[22px] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path d="M18 20V10M12 20V4M6 20v-6" strokeWidth="2" strokeLinecap="round"/>
      </svg>
    ),
  },
]

export function MerchantTabBar() {
  const pathname = usePathname()

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 max-w-[480px] mx-auto bg-card z-50 px-2 py-1.5 flex items-center justify-around pb-safe"
      style={{ borderTop: '2px solid #DAD3C2' }}
    >
      {TABS.map(tab => {
        const isActive = pathname === tab.href || (tab.href !== '/merchant' && pathname.startsWith(tab.href))
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={`relative flex flex-col items-center justify-center w-16 py-1 transition-colors min-h-[48px] ${
              isActive ? 'text-ink' : 'text-muted hover:text-ink'
            }`}
          >
            {isActive && (
              <div className="absolute -top-[7.5px] w-8 h-[3px] bg-amber rounded-full" />
            )}
            {tab.icon}
            <span className={`text-[11px] mt-0.5 ${isActive ? 'font-bold' : 'font-medium'}`}>{tab.label}</span>
          </Link>
        )
      })}
    </nav>
  )
}

interface MerchantRailProps {
  children?: React.ReactNode
  shopName?: string | null
}

// The rail shows the merchant's own shop name, read once per page load from /api/merchant/me.
let cachedShopName: string | null = null

export function MerchantSideRail({ shopName }: MerchantRailProps) {
  const pathname = usePathname()
  const [name, setName] = useState<string | null>(shopName ?? cachedShopName)
  useEffect(() => {
    if (shopName) {
      cachedShopName = shopName
      setName(shopName)
      return
    }
    if (cachedShopName || !tokens.merchant()) return
    api
      .me()
      .then((s) => {
        cachedShopName = s.name
        setName(s.name)
      })
      .catch(() => {})
  }, [shopName])

  return (
    <aside className="hidden lg:flex flex-col w-56 shrink-0 bg-card border-r-2 border-warmBorder min-h-screen pt-8 px-4">
      {/* Brand */}
      <div className="mb-8">
        <PhirAanaLogo size="sm" />
        {name && <h2 className="text-ink font-bold text-lg mt-2">{name}</h2>}
      </div>

      <nav className="flex flex-col gap-1">
        {TABS.map(tab => {
          const isActive = pathname === tab.href || (tab.href !== '/merchant' && pathname.startsWith(tab.href))
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-card transition-colors min-h-[48px] font-medium text-sm ${
                isActive
                  ? 'bg-ink text-card'
                  : 'text-muted hover:bg-paper hover:text-ink'
              }`}
            >
              {tab.icon}
              {tab.label}
            </Link>
          )
        })}
      </nav>

      <div className="mt-auto pb-6">
        <Link href="/merchant/settings" className="flex items-center gap-2 text-sm font-medium text-muted hover:text-ink transition-colors py-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 7h16M4 12h16M4 17h10" strokeWidth="2" strokeLinecap="round" />
          </svg>
          My shop
        </Link>
        <Link
          href="/merchant/qr"
          className="flex items-center gap-2 text-sm font-medium text-muted hover:text-ink transition-colors py-2"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <rect x="3" y="3" width="7" height="7" rx="1" strokeWidth="2"/>
            <rect x="14" y="3" width="7" height="7" rx="1" strokeWidth="2"/>
            <rect x="3" y="14" width="7" height="7" rx="1" strokeWidth="2"/>
            <path d="M14 14h3v3h-3zM17 17h4M14 17h.01M17 14v4" strokeWidth="2" strokeLinecap="round"/>
          </svg>
          Show QR
        </Link>
      </div>
    </aside>
  )
}
