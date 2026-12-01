import "server-only";

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import type { User } from "@supabase/supabase-js";
import { getServerSupabase } from "./supabase/server";
import { isAdminUser } from "./auth-role";
import { ADMIN_SESSION_COOKIE, verifyAdminSessionToken } from "./admin-auth";

export async function getCurrentUser(): Promise<User | null> {
  const supabase = await getServerSupabase();
  if (!supabase) return null;
  const { data } = await supabase.auth.getUser();
  return data.user ?? null;
}

export async function requireUser(nextPath = "/account"): Promise<User> {
  const user = await getCurrentUser();
  if (!user) redirect(`/account?next=${encodeURIComponent(nextPath)}`);
  return user;
}

export async function hasAdminSession(): Promise<boolean> {
  const token = (await cookies()).get(ADMIN_SESSION_COOKIE)?.value;
  return verifyAdminSessionToken(token);
}

export async function requireAdmin(): Promise<void> {
  const user = await getCurrentUser();
  if (isAdminUser(user)) return;
  if (await hasAdminSession()) return;
  redirect("/admin/login");
}
