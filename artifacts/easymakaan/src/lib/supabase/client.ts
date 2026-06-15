import { createClient as createSupabaseClient } from "@supabase/supabase-js"

function resolveSupabaseUrl(raw: string | undefined): string | undefined {
  if (!raw) return undefined
  // Already a valid HTTP(S) URL — use as-is
  if (raw.startsWith("http://") || raw.startsWith("https://")) return raw
  // Postgres connection string was provided — derive the REST URL from the host
  // e.g. postgresql://postgres:...@db.uvjuisclwutezyqeliyj.supabase.co:5432/postgres
  //   → https://uvjuisclwutezyqeliyj.supabase.co
  const pgMatch = raw.match(/@db\.([^.]+)\.supabase\.co/)
  if (pgMatch) return `https://${pgMatch[1]}.supabase.co`
  // JWT anon key passed as URL by mistake — try to extract ref from payload
  try {
    const payload = JSON.parse(atob(raw.split(".")[1]))
    if (payload?.ref) return `https://${payload.ref}.supabase.co`
  } catch {}
  return raw
}

function resolveAnonKey(raw: string | undefined, urlRaw: string | undefined): string | undefined {
  if (!raw) return undefined
  // If user accidentally swapped URL and key, detect the JWT and use it
  if (raw.startsWith("ey")) return raw
  // Maybe the key was put in the URL field — try to extract from there
  if (urlRaw?.startsWith("ey")) return urlRaw
  return raw
}

const rawUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined
const rawKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

const supabaseUrl = resolveSupabaseUrl(rawUrl) ?? resolveSupabaseUrl(rawKey)
const supabaseAnonKey = resolveAnonKey(rawKey, rawUrl)

export const isSupabaseConfigured =
  Boolean(supabaseUrl?.startsWith("https://")) && Boolean(supabaseAnonKey?.startsWith("ey"))

let _client: ReturnType<typeof createSupabaseClient> | null = null

export function createClient() {
  if (_client) return _client
  if (!isSupabaseConfigured) return null
  _client = createSupabaseClient(supabaseUrl!, supabaseAnonKey!)
  return _client
}
