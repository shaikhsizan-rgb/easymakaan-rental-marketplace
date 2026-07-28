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
  // Accept both legacy JWT format (eyJ...) and new publishable key format (sb_publishable_...)
  if (raw.startsWith("ey") || raw.startsWith("sb_")) return raw
  // Maybe the key was put in the URL field — try to extract from there
  if (urlRaw?.startsWith("ey") || urlRaw?.startsWith("sb_")) return urlRaw
  return raw
}

const rawUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined
const rawKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

const supabaseUrl = resolveSupabaseUrl(rawUrl) ?? resolveSupabaseUrl(rawKey)
// Strip any trailing path (e.g. /rest/v1/) — the client needs the bare origin
const supabaseUrlClean = supabaseUrl
  ? supabaseUrl.replace(/^(https:\/\/[^/]+).*$/, "$1")
  : undefined
const supabaseAnonKey = resolveAnonKey(rawKey, rawUrl)

export const isSupabaseConfigured =
  Boolean(supabaseUrlClean?.startsWith("https://")) &&
  Boolean(supabaseAnonKey?.startsWith("ey") || supabaseAnonKey?.startsWith("sb_"))

let _client: ReturnType<typeof createSupabaseClient> | null = null

export function createClient() {
  if (_client) return _client
  if (!isSupabaseConfigured) return null
  _client = createSupabaseClient(supabaseUrlClean!, supabaseAnonKey!)
  return _client
}
