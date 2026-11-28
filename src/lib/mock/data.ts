// Mock data — Phase 1 only. Backend replaces this in Phase 3.
// All data here is flagged as sample. The UI shows the ribbon
// "SAMPLE UI FIXTURE — not real data" whenever this is used.

import type {
  ShopPublic,
  Passport,
  LanePin,
  FeedItem,
  DashboardStats,
  Special,
  PlanResult,
  ScoreboardData,
  CustomerRow,
  ShopCard,
  JoinResult,
} from '../types'

export const MOCK_SHOP: ShopPublic = {
  code: 'SHARMA',
  name: 'Sharma Tea Stall',
  category: 'tea',
  rewardText: 'Free chai on the 5th visit',
  rewardAfter: 5,
  lane: { id: 1, name: 'Marol Lane' },
}

export const MOCK_SHOP_2: ShopPublic = {
  code: 'MEENA1',
  name: 'Meena Bakery',
  category: 'bakery',
  rewardText: 'Free cookie on 5th visit',
  rewardAfter: 5,
  lane: { id: 1, name: 'Marol Lane' },
}

export const MOCK_SHOP_3: ShopPublic = {
  code: 'RAVI01',
  name: 'Ravi Juice',
  category: 'juice',
  rewardText: 'Free juice on 5th visit',
  rewardAfter: 5,
  lane: { id: 1, name: 'Marol Lane' },
}

export const MOCK_JOIN_RESULT: JoinResult = {
  customerToken: 'mock-token-abc123',
  stamp: {
    id: 101,
    stampedAt: new Date().toISOString(),
    source: 'scan',
    alreadyToday: false,
    geoOk: null,
  },
  shop: MOCK_SHOP,
  stampCountAtShop: 3,
  reward: { progress: 3, target: 5, text: 'Free chai on the 5th visit' },
  lane: { id: 1, name: 'Marol Lane', collected: 3, total: 8 },
  consent: { whatsappOffers: false },
}

// Lane map — Marol Lane, approximate Andheri East coords
export const MOCK_PASSPORT: Passport = {
  lane: {
    id: 1,
    name: 'Marol Lane',
    center: { lat: 19.1136, lon: 72.8697 },
  },
  shops: [
    {
      code: 'SHARMA',
      name: 'Sharma Tea Stall',
      lat: 19.1142,
      lon: 72.8692,
      collected: true,
      visits: 3,
      lastVisitDays: 1,
    },
    {
      code: 'RAVI01',
      name: 'Ravi Juice',
      lat: 19.1138,
      lon: 72.8705,
      collected: true,
      visits: 2,
      lastVisitDays: 11,
    },
    {
      code: 'MEENA1',
      name: 'Meena Bakery',
      lat: 19.1131,
      lon: 72.8699,
      collected: true,
      visits: 1,
      lastVisitDays: 5,
    },
    { lat: 19.1125, lon: 72.8688, collected: false },
    { lat: 19.1148, lon: 72.8710, collected: false },
    { lat: 19.1155, lon: 72.8695, collected: false },
    { lat: 19.1120, lon: 72.8702, collected: false },
    { lat: 19.1140, lon: 72.8718, collected: false },
  ],
  collected: 3,
  total: 8,
  quest: {
    title: 'Visit 1 more shop on your lane',
    progress: 2,
    target: 3,
    reason: 'Rain is expected 5–8 PM, so a warm snack stop is likely to be popular. Rewards are set by the shops.',
  },
  weather: {
    summary: 'Rain 5–8 PM',
    maxPrecipProbability: 75,
    window: '5–8 PM',
    source: 'open-meteo',
    fetchedAt: new Date().toISOString(),
  },
}

// Mock feed items — newest first
function minutesAgo(n: number): string {
  return new Date(Date.now() - n * 60 * 1000).toISOString()
}

export const MOCK_FEED_ITEMS: FeedItem[] = [
  {
    visitId: 201,
    customerLabel: 'Priya',
    at: minutesAgo(0),
    source: 'scan',
    visitNumber: 2,
    fromShop: null,
    isSample: true,
  },
  {
    visitId: 202,
    customerLabel: 'Rahul',
    at: minutesAgo(4),
    source: 'scan',
    visitNumber: 1,
    fromShop: 'Meena Bakery',
    isSample: true,
  },
  {
    visitId: 203,
    customerLabel: 'Ananya',
    at: minutesAgo(22),
    source: 'scan',
    visitNumber: 3,
    fromShop: null,
    isSample: true,
  },
]

export const MOCK_DASHBOARD_STATS: DashboardStats = {
  stamps: 4,
  newCustomers: 2,
  repeatCustomers: 2,
}

export const MOCK_SPECIAL: Special | null = null

export const MOCK_PLAN_RESULT: PlanResult = {
  run: {
    id: 1,
    mode: 'rules',
    provider: 'none',
    model: 'rules-v1',
    fallbackUsed: false,
    durationMs: 320,
    trace: [
      { step: 1, type: 'tool', name: 'get_shop_visits', summary: '14 regulars, 11 not messaged this week' },
      { step: 2, type: 'tool', name: 'get_visit_times', summary: 'Quietest time is 3 to 5 PM' },
      { step: 3, type: 'tool', name: 'get_weather', summary: 'Rain likely 5 to 8 PM' },
      { step: 4, type: 'tool', name: 'get_neighbour_shops', summary: 'Meena Bakery is 180 m away' },
      { step: 5, type: 'guardrail', name: 'check_caps', summary: '1 message removed — cooldown not met' },
    ],
  },
  proposals: [
    {
      id: 1,
      customerLabel: 'Priya',
      kind: 'winback',
      sendWindow: 'Best time 4 to 6 PM',
      reason: 'Came 4 times, last visit 11 days ago',
      messageText: 'Priya ji, 11 din ho gaye! Sharma Tea Stall mein aapka intezaar hai. Aaj aaiye?',
      messageLang: 'hi',
      englishGloss: 'Priya, it has been 11 days! Sharma Tea Stall is waiting for you. Come today?',
      neighbour: null,
      status: 'proposed',
    },
    {
      id: 2,
      customerLabel: 'Amit',
      kind: 'slow_hour',
      sendWindow: 'Best time 3 to 5 PM',
      reason: 'Quiet afternoon slot; 2 visits, last visit 8 days ago',
      messageText: 'Amit bhai, aaj dopahar mein chai ke liye aao. Quiet time hai, aaram se baat karenge.',
      messageLang: 'hi',
      englishGloss: 'Amit, come for chai this afternoon. It is quiet now — we can chat.',
      neighbour: null,
      status: 'proposed',
    },
    {
      id: 3,
      customerLabel: 'Deepa',
      kind: 'neighbour',
      sendWindow: 'Anytime today',
      reason: 'Sent to Meena Bakery; rain expected 5–8 PM',
      messageText: 'Deepa ji, baarish se pehle Meena Bakery ke fresh buns zaroor try karein. Phir aana!',
      messageLang: 'hi',
      englishGloss: 'Deepa, try Meena Bakery\'s fresh buns before the rain. Come again!',
      neighbour: { name: 'Meena Bakery', distanceM: 180 },
      status: 'proposed',
    },
  ],
}

export const MOCK_SCOREBOARD: ScoreboardData = {
  stampsWeek: 23,
  uniqueCustomers: 14,
  repeatCustomers: 9,
  messagesOpened: 8,
  returnedWithin7d: 3,
  newViaNeighbour: 2,
  showRatio: true,
  notes: {
    returned: 'Came back within 7 days of a message. Not proof the message caused it.',
  },
  dataMode: 'sample_mixed',
}

export const MOCK_CUSTOMERS: CustomerRow[] = [
  { customerRef: 'ref-001', customerLabel: 'P•••• (98•••• ••210)', visits: 4, lastVisitDays: 1, consentActive: true, rewardDue: false },
  { customerRef: 'ref-002', customerLabel: 'R•••• (91•••• ••842)', visits: 3, lastVisitDays: 11, consentActive: true, rewardDue: false },
  { customerRef: 'ref-003', customerLabel: 'A•••• (90•••• ••517)', visits: 5, lastVisitDays: 5, consentActive: false, rewardDue: true },
  { customerRef: 'ref-004', customerLabel: 'S•••• (98•••• ••304)', visits: 2, lastVisitDays: 8, consentActive: true, rewardDue: false },
  { customerRef: 'ref-005', customerLabel: 'M•••• (70•••• ••771)', visits: 1, lastVisitDays: 3, consentActive: false, rewardDue: false },
]

// Shop cards (customer view), keyed by shop code. Coordinates match MOCK_PASSPORT.
function directions(lat: number, lon: number): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lon}`
}

export const MOCK_SHOP_CARDS: Record<string, ShopCard> = {
  SHARMA: {
    shop: MOCK_SHOP,
    distanceM: 120,
    lat: 19.1142,
    lon: 72.8692,
    visits: 3,
    lastVisitDays: 1,
    latestMessage: {
      text: 'Priya ji, aaj shaam baarish hai. Garam chai taiyaar hai, aaiye!',
      englishGloss: 'Priya, it is raining this evening. Hot chai is ready, come over!',
      at: '2026-11-28T09:30:00.000Z',
    },
    directionsUrl: directions(19.1142, 72.8692),
    canStopMessages: true,
  },
  MEENA1: {
    shop: MOCK_SHOP_2,
    distanceM: 150,
    lat: 19.1131,
    lon: 72.8699,
    visits: 1,
    lastVisitDays: 5,
    latestMessage: {
      text: 'Hi Priya! Today at Meena Bakery: warm jeera biscuits at 5 PM. See you soon?',
      englishGloss: 'Hi Priya! Today at Meena Bakery: warm jeera biscuits at 5 PM. See you soon?',
      at: '2026-11-27T11:00:00.000Z',
    },
    directionsUrl: directions(19.1131, 72.8699),
    canStopMessages: true,
  },
  RAVI01: {
    shop: MOCK_SHOP_3,
    distanceM: 185,
    lat: 19.1138,
    lon: 72.8705,
    visits: 2,
    lastVisitDays: 11,
    latestMessage: null,
    directionsUrl: directions(19.1138, 72.8705),
    canStopMessages: false,
  },
}

// Live feed updates (added every few seconds in the dashboard)
export const MOCK_LIVE_ADDITIONS: FeedItem[] = [
  {
    visitId: 204,
    customerLabel: 'Sunita',
    at: new Date().toISOString(),
    source: 'scan',
    visitNumber: 1,
    fromShop: null,
    isSample: true,
  },
  {
    visitId: 205,
    customerLabel: 'Vikas',
    at: new Date().toISOString(),
    source: 'scan',
    visitNumber: 4,
    fromShop: null,
    isSample: true,
  },
]
