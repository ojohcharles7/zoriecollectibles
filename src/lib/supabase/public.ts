import "server-only";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { SUPABASE_ANON_KEY, SUPABASE_URL, isSupabaseConfigured } from "@/lib/config";

let cached: SupabaseClient | null | undefined;

/** Anonymous client for public reads (no cookies) so pages can stay static. */
export function getPublicClient(): SupabaseClient | null {
  if (cached !== undefined) return cached;
  cached = isSupabaseConfigured
    ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
        auth: { persistSession: false, autoRefreshToken: false },
      })
    : null;
  return cached;
}
