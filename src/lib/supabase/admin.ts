import "server-only";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { SUPABASE_URL, isSupabaseConfigured } from "@/lib/config";
import { serverEnv } from "@/lib/server-env";

let cached: SupabaseClient | null | undefined;

export function getAdminClient(): SupabaseClient | null {
  if (cached !== undefined) return cached;
  const key = serverEnv.serviceRoleKey;
  cached =
    isSupabaseConfigured && key
      ? createClient(SUPABASE_URL, key, {
          auth: { persistSession: false, autoRefreshToken: false },
        })
      : null;
  return cached;
}
