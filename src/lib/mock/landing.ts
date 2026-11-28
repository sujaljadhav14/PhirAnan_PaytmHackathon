// Landing-page illustrations only (CLAUDE.md rule 2: mock data lives in src/lib/mock/).
// These are drawings of the idea with made-up shops, not data. Every place that shows
// them carries the tag "Sample illustration — not real data".

export const LANDING_LANE_NAME = 'Marol Lane'

export interface IllustrationShop {
  id: string
  name: string
  short: string
  category: string
  collected: boolean
}

export const LANDING_SHOPS: IllustrationShop[] = [
  { id: 'sharma', name: 'Sharma Tea Stall', short: 'Tea stall', category: 'Tea & snacks', collected: true },
  { id: 'meena', name: 'Meena Bakery', short: 'Bakery', category: 'Bakery', collected: true },
  { id: 'ravi', name: 'Ravi Juice', short: 'Juice shop', category: 'Fresh juice', collected: false },
]

/** Quest shown in the illustrations: visit all three shops this week. */
export const LANDING_QUEST = {
  target: LANDING_SHOPS.length,
  done: LANDING_SHOPS.filter((s) => s.collected).length,
}
