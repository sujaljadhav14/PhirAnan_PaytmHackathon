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
  if (code === 'MEENA1') {
    return {
      ...MOCK_SHOP_CARD,
      shop: { ...MOCK_SHOP, code: 'MEENA1', name: 'Meena Bakery', category: 'bakery', rewardText: 'Free cookie on 5th visit' },
      visits: 1,
      lastVisitDays: 5,
    }
  }
  if (code === 'RAVI01') {
    return {
      ...MOCK_SHOP_CARD,
      shop: { ...MOCK_SHOP, code: 'RAVI01', name: 'Ravi Juice', category: 'juice', rewardText: 'Free juice on 5th visit' },
      visits: 2,
      lastVisitDays: 11,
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
