import type { User } from "@supabase/supabase-js";

/**
 * Only trust app_metadata — user_metadata is writable by the user and must
 * never be used for authorization.
 */
export function isAdminUser(user: User | null | undefined): boolean {
  return user?.app_metadata?.role === "admin";
}
