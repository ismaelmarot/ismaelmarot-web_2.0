import { createBrowserClient } from '@supabase/ssr'

export const createClient = () => {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
  const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseKey) {
    return null
  }

  return createBrowserClient(supabaseUrl, supabaseKey)
}

export type SupabaseClientInstance = NonNullable<ReturnType<typeof createClient>>
