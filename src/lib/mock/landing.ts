// Landing-page illustrations only (CLAUDE.md rule 2: mock data lives in src/lib/mock/).
// Generic visual placeholders with no real shop names, lane names, or business statistics.

export const LANDING_LANE_NAME = 'Your local lane'

export interface IllustrationShop {
  id: 'tea' | 'bakery' | 'juice'
  label: string
  category: string
  visited: boolean
}

export const LANDING_SHOPS: IllustrationShop[] = [
  { id: 'tea', label: 'Tea & snacks', category: 'Tea & snacks', visited: true },
  { id: 'bakery', label: 'Bakery', category: 'Bakery', visited: true },
  { id: 'juice', label: 'Fresh juice', category: 'Fresh juice', visited: false },
]
