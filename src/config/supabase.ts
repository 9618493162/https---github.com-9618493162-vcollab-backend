import { createClient } from '@supabase/supabase-js'

// Environment variables with production fallback
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://wwdbdstbbpcmcbzwgunj.supabase.co'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind3ZGJkc3RiYnBjbWNiendndW5qIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzQ2ODU0MzIsImV4cCI6MjA1MDI2MTQzMn0.r4mSbJVR3hNKbQ4q0oqvz2-ikjtAkYZRX9f1xJVcUWU'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
