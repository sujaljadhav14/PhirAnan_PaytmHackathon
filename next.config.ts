import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // NEXT_DIST_DIR lets a production build run next to the dev server (e.g. .next-prod for a speed check).
  distDir: process.env.NEXT_DIST_DIR || '.next',
  // Phase 1: UI only. No external images needed yet.
  images: {
    unoptimized: false,
  },
}

export default nextConfig
