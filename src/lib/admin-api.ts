import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import { getServerSupabase } from "./supabase/server";
import { getAdminClient } from "./supabase/admin";
import { isAdminUser } from "./auth-role";
import { hasAdminSession } from "./auth";

export type AdminApiError = "not_configured" | "unauthorized" | "forbidden" | null;

export async function getAdminApiContext(): Promise<{
  client: SupabaseClient | null;
  error: AdminApiError;
}> {
  const passwordAdmin = await hasAdminSession();
  const supabase = await getServerSupabase();

  let user = null;
  if (supabase) {
    const {
      data: { user: currentUser },
    } = await supabase.auth.getUser();
    user = currentUser;
  }

  if (!passwordAdmin && !isAdminUser(user)) {
    if (!supabase) return { client: null, error: "not_configured" };
    return { client: supabase, error: user ? "forbidden" : "unauthorized" };
  }

  const client = getAdminClient() ?? supabase;
  if (!client) return { client: null, error: "not_configured" };
  return { client, error: null };
}
