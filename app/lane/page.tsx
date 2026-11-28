'use client'
import React, { useState, useMemo } from 'react'
import dynamic from 'next/dynamic'
import { ChevronUp, ChevronDown } from 'lucide-react'
import { QuestHeader } from '@/src/components/quest/QuestHeader'
import { QuestPanel } from '@/src/components/quest/QuestPanel'
import { MerchantDetailSheet } from '@/src/components/quest/MerchantDetailSheet'
import type { QuestShopNode } from '@/src/components/quest/QuestMap'
import { getPassport } from '@/src/lib/data'

const QuestMap = dynamic(
  () => import('@/src/components/quest/QuestMap').then((m) => m.QuestMap),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full bg-alex-surface-low flex items-center justify-center">
        <div className="animate-pulse font-inter text-sm text-alex-muted">Loading lane map…</div>
      </div>
    ),
  }
)

const INITIAL_SHOP_NODES: QuestShopNode[] = [
  {
    id: 'sharma',
    code: 'SHARMA',
    name: 'Sharma Tea Stall',
    category: 'Tea & snacks',
    lat: 19.1144,
    lon: 72.8689,
    collected: true,
    distanceM: 120,
    visits: 3,
    lastVisitDays: 1,
    latestUpdate: 'Fresh ginger chai batch ready for the evening rush.',
    campaign: '5th stamp: Free cutting chai (set by merchant)',
  },
  {
    id: 'ravi',
    code: 'RAVI01',
    name: 'Ravi Juice',
    category: 'Fresh juice',
    lat: 19.1139,
    lon: 72.8708,
    collected: true,
    distanceM: 185,
    visits: 2,
    lastVisitDays: 11,
    latestUpdate: 'Seasonal mosambi and watermelon presses available today.',
    campaign: '5th stamp: Regular juice reward (set by merchant)',
  },
  {
    id: 'meena',
    code: 'MEENA1',
    name: 'Meena Bakery',
    category: 'Bakery',
    lat: 19.1128,
    lon: 72.8698,
    collected: true,
    distanceM: 150,
    visits: 1,
    lastVisitDays: 5,
    latestUpdate: 'Warm jeera biscuits and maska buns out of the oven.',
    campaign: '5th stamp: Fresh bakery treat (set by merchant)',
  },
  {
    id: 'u-1',
    name: 'Marol Corner Bakery',
    category: 'Bakery',
    lat: 19.1149,
    lon: 72.8703,
    collected: false,
    distanceM: 210,
    visits: 0,
    campaign: 'Merchant loyalty campaign active on Marol Lane',
    hint: 'Find a new bakery near Marol Lane to advance this week’s quest.',
  },
  {
    id: 'u-2',
    name: 'Local Café Stop',
    category: 'Cafe',
    lat: 19.1124,
    lon: 72.8684,
    collected: false,
    distanceM: 260,
    visits: 0,
    hint: 'A quiet neighbourhood café two blocks south-west of your position.',
  },
  {
    id: 'u-3',
    name: 'Neighbourhood Snack Bar',
    category: 'Snacks',
    lat: 19.1154,
    lon: 72.8691,
    collected: false,
    distanceM: 290,
    visits: 0,
    hint: 'Popular evening snack counter near the north lane junction.',
  },
  {
    id: 'u-4',
    name: 'Lane Salon & Grooming',
    category: 'Salon',
    lat: 19.1121,
    lon: 72.8712,
    collected: false,
    distanceM: 340,
    visits: 0,
    hint: 'Participating neighbourhood service shop on the east side.',
  },
  {
    id: 'u-5',
    name: 'Tailor & Alterations',
    category: 'Tailor',
    lat: 19.1141,
    lon: 72.8721,
    collected: false,
    distanceM: 380,
    visits: 0,
    hint: 'Local tailoring studio along the outer Marol Lane loop.',
  },
]

export default function LanePage() {
  const passport = getPassport()
  const [shops, setShops] = useState<QuestShopNode[]>(INITIAL_SHOP_NODES)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [drawerShopId, setDrawerShopId] = useState<string | null>(null)
  const [mobileSheetExpanded, setMobileSheetExpanded] = useState(false)

  const collectedCount = useMemo(() => shops.filter((s) => s.collected).length, [shops])
  const drawerShop = useMemo(
    () => shops.find((s) => s.id === drawerShopId) ?? null,
    [shops, drawerShopId]
  )

  const handleSelectShop = (shop: QuestShopNode) => {
    setSelectedId(shop.id)
    setDrawerShopId(shop.id)
  }

  const handleExploreNext = () => {
    const next = shops.find((s) => !s.collected)
    if (next) {
      handleSelectShop(next)
    }
  }

  const handleCollectDemo = (shopId: string) => {
    setShops((prev) =>
      prev.map((s) =>
        s.id === shopId
          ? {
              ...s,
              collected: true,
              visits: s.visits + 1,
              lastVisitDays: 0,
            }
          : s
      )
    )
  }

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden bg-alex-surface text-alex-ink font-inter flex flex-col overflow-x-hidden">
      {/* Refined Editorial Header */}
      <QuestHeader
        collected={collectedCount}
        total={shops.length}
        weatherSummary={passport.weather?.summary ?? null}
      />

      {/* Responsive Split Workspace:
          - Desktop (lg+): fixed 62% map left, independently scrollable 38% quest panel right
          - Tablet (md): stacked map + panel
          - Mobile (<md): ~48vh map + scrollable bottom sheet */}
      <main className="flex-1 min-h-0 w-full max-w-[1440px] mx-auto flex flex-col lg:grid lg:grid-cols-12">
        {/* MAP AREA (60-65% on desktop, ~48% height on mobile) */}
        <section
          className="relative w-full h-[48vh] min-h-[340px] md:h-[54vh] lg:h-full lg:min-h-0 lg:col-span-7 xl:col-span-8 overflow-hidden"
          aria-label="Marol Lane interactive map"
        >
          <QuestMap
            shops={shops}
            center={passport.lane.center}
            selectedId={selectedId}
            onSelectShop={handleSelectShop}
          />
        </section>

        {/* QUEST PANEL:
            - Desktop: independently scrollable column
            - Mobile: elevated bottom sheet */}
        <section
          className={`relative z-20 -mt-5 md:mt-0 bg-alex-surface rounded-t-[28px] md:rounded-none lg:col-span-5 xl:col-span-4 lg:h-full lg:min-h-0 lg:overflow-y-auto px-4 pt-3 pb-10 sm:px-6 md:py-6 ${
            mobileSheetExpanded ? 'min-h-[65vh]' : ''
          }`}
          style={{ boxShadow: '0 -8px 24px rgba(22, 25, 34, 0.08)' }}
          aria-label="Weekly quest and neighbourhood collection"
        >
          {/* Mobile Bottom Sheet Handle & Toggle */}
          <button
            type="button"
            onClick={() => setMobileSheetExpanded((v) => !v)}
            className="md:hidden w-full flex flex-col items-center pb-3 cursor-pointer"
            aria-label={mobileSheetExpanded ? 'Collapse quest panel' : 'Expand quest panel'}
          >
            <span className="w-10 h-1 rounded-full bg-alex-surface-dim mb-1.5" />
            <span className="inline-flex items-center gap-1 font-publicSans text-[10px] font-semibold tracking-[0.14em] uppercase text-alex-muted">
              {mobileSheetExpanded ? (
                <>
                  <ChevronDown className="w-3 h-3" /> Collapse
                </>
              ) : (
                <>
                  <ChevronUp className="w-3 h-3" /> Quest &amp; Collection
                </>
              )}
            </span>
          </button>

          <QuestPanel
            shops={shops}
            collectedCount={collectedCount}
            totalCount={shops.length}
            weatherSummary={passport.weather?.summary ?? null}
            selectedId={selectedId}
            onSelectShop={handleSelectShop}
            onExploreNext={handleExploreNext}
          />
        </section>
      </main>

      {/* Merchant Detail Drawer / Bottom Sheet */}
      <MerchantDetailSheet
        shop={drawerShop}
        onClose={() => setDrawerShopId(null)}
        onCollectDemo={handleCollectDemo}
      />
    </div>
  )
}
