import { createBrowserClient } from '@supabase/ssr'

// Single source of truth for the Supabase client.
// Import this into every component that needs Supabase — never call createClient() directly.
export const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)