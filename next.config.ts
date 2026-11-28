import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Phase 1: UI only. No external images needed yet.
  images: {
    unoptimized: false,
  },
}

export default nextConfig
