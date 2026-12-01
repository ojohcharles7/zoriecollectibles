import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { User } from "@supabase/supabase-js";
import { SUPABASE_ANON_KEY, SUPABASE_URL, isSupabaseConfigured } from "@/lib/config";
import { isAdminUser } from "@/lib/auth-role";
import { ADMIN_SESSION_COOKIE, verifyAdminSessionToken } from "@/lib/admin-auth";

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });
  const path = request.nextUrl.pathname;

  const passwordAdmin = await verifyAdminSessionToken(
    request.cookies.get(ADMIN_SESSION_COOKIE)?.value,
  );

  let user: User | null = null;
  if (isSupabaseConfigured) {
    const supabase = createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          );
        },
      },
    });

    const {
      data: { user: currentUser },
    } = await supabase.auth.getUser();
    user = currentUser;
  }

  const redirectTo = (target: string) => {
    const url = request.nextUrl.clone();
    const parsed = new URL(target, request.url);
    url.pathname = parsed.pathname;
    url.search = parsed.search;
    const res = NextResponse.redirect(url);
    supabaseResponse.cookies.getAll().forEach((cookie) => res.cookies.set(cookie));
    return res;
  };

  const isAdmin = isAdminUser(user) || passwordAdmin;
  const isAdminPath = path === "/admin" || path.startsWith("/admin/");

  if (isAdminPath && path !== "/admin/login" && !isAdmin) {
    return redirectTo("/admin/login");
  }

  if (path === "/admin/login" && isAdmin) {
    return redirectTo("/admin");
  }

  const needsAuth =
    path === "/checkout" ||
    path === "/account/orders" ||
    path.startsWith("/account/orders/");

  if (needsAuth && !user) {
    return redirectTo(`/account?next=${encodeURIComponent(path)}`);
  }

  return supabaseResponse;
}
