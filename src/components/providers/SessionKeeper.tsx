"use client";

import { useEffect } from "react";
import { getBrowserClient } from "@/lib/supabase/client";

/**
 * Keeps the customer signed in across app opens. The session lives in cookies
 * (400-day default) and the refresh token renews the access token when it has
 * expired. Sign-out is the only action that clears it.
 */
export function SessionKeeper() {
  useEffect(() => {
    const supabase = getBrowserClient();
    if (!supabase) return;

    const refresh = () => {
      void supabase.auth.getSession().catch(() => {});
    };

    refresh();

    const onVisibility = () => {
      if (document.visibilityState === "visible") refresh();
    };

    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  return null;
}
