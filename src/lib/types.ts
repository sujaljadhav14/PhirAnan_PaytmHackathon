// Types for Phir Aana — mirrors the data model in docs/ARCHITECTURE.md §4
// These are the shapes that pages and components work with.
// In Phase 1 all data comes from src/lib/mock/; the backend can replace it later.

export type Language = 'en' | 'hi' | 'mr'
export type Category = 'tea' | 'cafe' | 'bakery' | 'juice' | 'snacks' | 'salon' | 'tailor' | 'repair' | 'kirana' | 'other'
export type StampSource = 'scan' | 'paytm_verified'
export type NudgeKind = 'winback' | 'slow_hour' | 'neighbour' | 'special'
export type NudgeStatus = 'proposed' | 'opened' | 'dismissed'
export type AgentMode = 'loop' | 'single' | 'rules'
export type DataMode = 'live' | 'sample_mixed'

// --- Shops ---
export interface Shop {
  id: number
  code: string
  name: string
  category: Category
  upiId: string        // masked on client: never full
  lat: number
  lon: number
  laneId: number
  laneOptIn: boolean
  rewardText: string
  rewardAfter: number
  whatsappPhone: string
  isSample: boolean
}

export interface ShopPublic {
  code: string
  name: string
  category: Category
  rewardText: string
  rewardAfter: number
  lane: { id: number; name: string }
}

// --- Lane & Passport ---
export interface LanePin {
  code?: string        // only if collected
  name?: string        // only if collected
  lat: number
  lon: number
  collected: boolean
  visits?: number
  lastVisitDays?: number
}

export interface Quest {
  title: string
  progress: number
  target: number
  reason: string
  bonusText?: string
}

export interface Weather {
  summary: string
  maxPrecipProbability: number
  window: string
  source: 'open-meteo'
  fetchedAt: string
}

export interface Passport {
  lane: { id: number; name: string; center: { lat: number; lon: number } }
  shops: LanePin[]
  collected: number
  total: number
  quest: Quest | null
  weather: Weather | null
}

// --- Customer / Join ---
export interface StampResult {
  id: number
  stampedAt: string
  source: StampSource
  alreadyToday: boolean
  geoOk: boolean | null
}

export interface RewardProgress {
  progress: number
  target: number
  text: string
}

export interface JoinResult {
  customerToken: string
  stamp: StampResult
  shop: ShopPublic
  stampCountAtShop: number
  reward: RewardProgress
  lane: { id: number; name: string; collected: number; total: number }
  consent: { whatsappOffers: boolean }
}

// --- Merchant Dashboard ---
export interface FeedItem {
  visitId: number
  customerLabel: string
  at: string
  source: StampSource
  visitNumber: number
  fromShop: string | null
  isSample: boolean
}

export interface DashboardStats {
  stamps: number
  newCustomers: number
  repeatCustomers: number
}

export interface Special {
  date: string
  text: string
}

export interface TraceStep {
  step: number
  type: 'tool' | 'llm' | 'guardrail' | 'fallback'
  name: string
  summary: string
}

// --- Agent / Plan ---
export interface Proposal {
  id: number
  customerLabel: string
  kind: NudgeKind
  sendWindow: string
  reason: string
  messageText: string
  messageLang: Language
  englishGloss: string
  neighbour: { name: string; distanceM: number } | null
  status: NudgeStatus
}

export interface AgentRun {
  id: number
  mode: AgentMode
  provider: string
  model: string
  fallbackUsed: boolean
  durationMs: number
  trace: TraceStep[]
}

export interface PlanResult {
  run: AgentRun
  proposals: Proposal[]
}

// --- Scoreboard ---
export interface ScoreboardData {
  stampsWeek: number
  uniqueCustomers: number
  repeatCustomers: number
  messagesOpened: number
  returnedWithin7d: number
  newViaNeighbour: number
  showRatio: boolean
  notes: {
    returned: string
    sample?: string
  }
  dataMode: DataMode
}

// --- Customer list ---
export interface CustomerRow {
  customerRef: string
  customerLabel: string
  visits: number
  lastVisitDays: number
  consentActive: boolean
  rewardDue: boolean
}

// --- Shop card (customer view) ---
export interface ShopCampaign {
  name: string
  description: string
  validity: string
  benefit: string
  eligibility: string
}

export interface ShopCard {
  shop: ShopPublic
  categoryLabel: string
  distanceM: number
  lat: number
  lon: number
  collected: boolean
  visits: number
  lastVisitDays: number
  latestMessage: { text: string; englishGloss: string; at: string } | null
  campaign: ShopCampaign | null
  collectible: {
    badgeName: string
    unlockedText: string
    lockedText: string
  }
  whatsappUrl: string | null
  directionsUrl: string | null
  canStopMessages: boolean
}
