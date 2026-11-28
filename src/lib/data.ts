// Data access layer — src/lib/data.ts
// Pages import data from here. In Phase 1, this returns mock data from src/lib/mock/.
// In Phase 3, the backend replaces these functions with real API calls without touching components.

import {
  MOCK_SHOP,
  MOCK_JOIN_RESULT,
  MOCK_PASSPORT,
  MOCK_FEED_ITEMS,
  MOCK_DASHBOARD_STATS,
  MOCK_SPECIAL,
  MOCK_PLAN_RESULT,
  MOCK_SCOREBOARD,
  MOCK_CUSTOMERS,
  MOCK_SHOP_CARD,
  MOCK_LIVE_ADDITIONS,
} from './mock/data'
import type {
  ShopPublic,
  JoinResult,
  Passport,
  FeedItem,
  DashboardStats,
  Special,
  PlanResult,
  ScoreboardData,
  CustomerRow,
  ShopCard,
} from './types'

export function getShopByCode(code: string): ShopPublic | null {
  if (code === 'notfound') return null
  if (code === 'SHARMA') return MOCK_SHOP
  return { ...MOCK_SHOP, code, name: `Shop ${code}` }
}

export function getMockJoinResult(consent: boolean): JoinResult {
  return { ...MOCK_JOIN_RESULT, consent: { whatsappOffers: consent } }
}

export function getPassport(): Passport {
  return MOCK_PASSPORT
}

export function getShopCard(code: string): ShopCard {
  const upper = code.toUpperCase()
  if (upper === 'MEENA1') {
    return {
      ...MOCK_SHOP_CARD,
      shop: {
        ...MOCK_SHOP,
        code: 'MEENA1',
        name: 'Meena Bakery',
        category: 'bakery',
        rewardText: 'Fresh bakery treat on the 5th visit',
        rewardAfter: 5,
      },
      categoryLabel: 'Neighbourhood Bakery',
      distanceM: 150,
      lat: 19.1128,
      lon: 72.8698,
      collected: true,
      visits: 1,
      lastVisitDays: 5,
      latestMessage: {
        text: 'Warm jeera biscuits and maska buns just came out of the oven.',
        englishGloss: 'Warm jeera biscuits and maska buns just came out of the oven.',
        at: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
      },
      campaign: {
        name: 'Fresh Oven Hour',
        description: "Stop by during Meena Bakery's afternoon bake for freshly made biscuits and buns.",
        validity: 'Weekdays · 4:30 PM – 6:30 PM',
        benefit: 'Counts toward your merchant-configured 5-visit loyalty milestone.',
        eligibility: 'Requires a verified eligible Paytm payment at Meena Bakery.',
      },
      collectible: {
        badgeName: 'Meena Bakery – Bakery Hunter',
        unlockedText: 'Meena Bakery is part of your neighbourhood collection.',
        lockedText: 'Discover this local favourite and add its badge to your collection.',
      },
      directionsUrl: 'https://www.google.com/maps/dir/?api=1&destination=19.1128,72.8698',
    }
  }
  if (upper === 'RAVI01') {
    return {
      ...MOCK_SHOP_CARD,
      shop: {
        ...MOCK_SHOP,
        code: 'RAVI01',
        name: 'Ravi Juice',
        category: 'juice',
        rewardText: 'Regular juice reward on the 5th visit',
        rewardAfter: 5,
      },
      categoryLabel: 'Fresh Juice Counter',
      distanceM: 185,
      lat: 19.1139,
      lon: 72.8708,
      collected: true,
      visits: 2,
      lastVisitDays: 11,
      latestMessage: {
        text: 'Aaj taaza mosambi aur tarbooz ka juice taiyaar hai.',
        englishGloss: 'Fresh sweet lime and watermelon juice is ready today.',
        at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
      },
      campaign: null,
      collectible: {
        badgeName: 'Ravi Juice – Citrus Regular',
        unlockedText: 'Ravi Juice is part of your neighbourhood collection.',
        lockedText: 'Discover this local favourite and add its badge to your collection.',
      },
      directionsUrl: 'https://www.google.com/maps/dir/?api=1&destination=19.1139,72.8708',
    }
  }
  return MOCK_SHOP_CARD
}

export function getDashboardData(): {
  shop: ShopPublic
  stats: DashboardStats
  feed: FeedItem[]
  special: Special | null
  liveAdditions: FeedItem[]
} {
  return {
    shop: MOCK_SHOP,
    stats: MOCK_DASHBOARD_STATS,
    feed: MOCK_FEED_ITEMS,
    special: MOCK_SPECIAL,
    liveAdditions: MOCK_LIVE_ADDITIONS,
  }
}

export function getPlanResult(): PlanResult {
  return MOCK_PLAN_RESULT
}

export function getScoreboard(): ScoreboardData {
  return MOCK_SCOREBOARD
}

export function getCustomers(): CustomerRow[] {
  return MOCK_CUSTOMERS
}
