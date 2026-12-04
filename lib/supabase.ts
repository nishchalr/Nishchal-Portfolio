import { createClient, type SupabaseClient } from "@supabase/supabase-js";

function normalizeHttpUrl(raw: string | undefined): string {
  const trimmed = (raw ?? "").trim();
  if (!trimmed) return "";

  const mdMatch = trimmed.match(/^\[(https?:\/\/[^\]]+)\]\((https?:\/\/[^)]+)\)$/i);
  const candidate = (mdMatch ? mdMatch[2] : trimmed).trim();

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString().replace(/\/$/, "");
    }
  } catch {
    return "";
  }
  return "";
}

const supabaseUrl = normalizeHttpUrl(process.env.NEXT_PUBLIC_SUPABASE_URL);
const supabaseAnonKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "").trim();

let cachedClient: SupabaseClient | null = null;

/**
 * Returns a memoized Supabase browser/client instance configured from public env vars.
 */
export function getSupabaseClient(): SupabaseClient | null {
  if (!supabaseUrl || !supabaseAnonKey) {
    return null;
  }
  if (!cachedClient) {
    try {
      cachedClient = createClient(supabaseUrl, supabaseAnonKey);
    } catch {
      return null;
    }
  }
  return cachedClient;
}
