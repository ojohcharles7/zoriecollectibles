"use client";

import { useEffect } from "react";
import { useCart } from "@/lib/cart-store";
import { getBrowserClient } from "@/lib/supabase/client";

/**
 * Keeps a signed-in customer's cart in sync with their `user_profiles` row:
 * merges the saved cart on mount, then upserts (debounced) on every change.
 */
export function ProfileCartSync() {
  useEffect(() => {
    const supabase = getBrowserClient();
    if (!supabase) return;

    let cancelled = false;
    let ready = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    (async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user || cancelled) return;

      const { data } = await supabase
        .from("user_profiles")
        .select("cart")
        .eq("id", user.id)
        .maybeSingle();

      if (cancelled) return;
      if (Array.isArray(data?.cart) && data.cart.length) {
        useCart.getState().merge(data.cart);
      }
      ready = true;
    })().catch(() => {
      ready = true;
    });

    const unsubscribe = useCart.subscribe((state) => {
      if (!ready) return;
      clearTimeout(timer);
      timer = setTimeout(async () => {
        try {
          const {
            data: { user },
          } = await supabase.auth.getUser();
          if (!user) return;
          await supabase.from("user_profiles").upsert({
            id: user.id,
            cart: state.items,
            updated_at: new Date().toISOString(),
          });
        } catch {
          // ignore transient network or auth errors during background sync
        }
      }, 900);
    });

    return () => {
      cancelled = true;
      clearTimeout(timer);
      unsubscribe();
    };
  }, []);

  return null;
}
