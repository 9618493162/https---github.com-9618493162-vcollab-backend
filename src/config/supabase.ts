import { createClient } from '@supabase/supabase-js'

// Environment variables are required - no fallback for security
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    '❌ Missing Supabase configuration!\n\n' +
    'Please set the following environment variables:\n' +
    '  - VITE_SUPABASE_URL\n' +
    '  - VITE_SUPABASE_ANON_KEY\n\n' +
    'Check your .env.production or .env.local file.'
  )
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
