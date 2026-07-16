import { createClient } from '@supabase/supabase-js'

// Environment variables with production fallback
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://wwdbdstbbpcmcbzwgunj.supabase.co'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind3ZGJkc3RiYnBjbWNiendndW5qIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQyMTAyNzIsImV4cCI6MjA5OTc4NjI3Mn0.NC7VUoJNKM3BkP0RagRhi_FScAyP2TDOpx-crPP4OnA'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
