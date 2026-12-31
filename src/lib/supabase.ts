import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const env = (import.meta as any).env ?? {}
const url = env.VITE_SUPABASE_URL as string | undefined
const anonKey = env.VITE_SUPABASE_ANON_KEY as string | undefined

export const isConfigured = Boolean(url && anonKey)

export const supabase: SupabaseClient | null =
  url && anonKey ? createClient(url, anonKey) : null

export function requireSupabase(): SupabaseClient {
  if (!supabase) throw new Error('Supabase belum dikonfigurasi. Isi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY.')
  return supabase
}
