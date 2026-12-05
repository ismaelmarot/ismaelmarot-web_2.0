import { useState, useEffect } from 'react'

export interface UseAppStatusReturn {
  enabled: boolean | null
  loading: boolean
  error: Error | null
}

export interface UseAppStatusParams {
  slug: string
  supabase: unknown
}

export interface SupabaseQuery {
  from(table: string): this
  select(field?: string | string[]): this
  eq(column: string, value: string | number | boolean): this
  single(): Promise<{ data: { enabled: boolean } | null; error: Error | null }>
}

export const useAppStatus = ({ slug, supabase }: UseAppStatusParams): UseAppStatusReturn => {
  const supabaseClient = supabase as unknown as SupabaseQuery
  const [enabled, setEnabled] = useState<boolean | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const { data, error: supaError } = await supabaseClient
          .from('applications')
          .select('enabled')
          .eq('slug', slug)
          .single()

        if (supaError) {
          setError(supaError)
          setEnabled(null)
          setLoading(false)
          return
        }

        setEnabled(data?.enabled ?? null)
      } catch (err) {
        console.error('Error fetching app status:', err)
        setError(err instanceof Error ? err : new Error(String(err)))
        setEnabled(null)
      } finally {
        setLoading(false)
      }
    }

    fetchStatus()
  }, [supabaseClient, slug])

  return { enabled, loading, error }
}