import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Removed `output: 'export'` — Vercel handles SSR natively.
  // Static export breaks Supabase Auth session refresh.
  images: {
    unoptimized: true,
  },
}

export default nextConfig