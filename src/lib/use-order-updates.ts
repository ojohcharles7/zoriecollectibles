"use client";

import { useEffect, useRef } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { getBrowserClient } from "@/lib/supabase/client";

let channelCounter = 0;

type OrderUpdatesOptions = {
  /** Postgres changes filter, e.g. `id=eq.ZC-12345678` or `user_id=eq.<uuid>`. */
  filter?: string;
  /** Fallback refresh interval (ms) while the tab is visible. */
  pollMs?: number;
};

/**
 * Keeps customer order data fresh while the page is open.
 *
 * Supabase Realtime pushes a refetch as soon as an admin changes an order, and
 * polling covers environments where WebSockets are blocked. Refreshes pause
 * while the tab is hidden and run immediately when it becomes visible again.
 */
export function useOrderUpdates(
  refresh: () => void | Promise<void>,
  { filter, pollMs = 25_000 }: OrderUpdatesOptions = {},
) {
  const refreshRef = useRef(refresh);

  useEffect(() => {
    refreshRef.current = refresh;
  }, [refresh]);

  useEffect(() => {
    const supabase = getBrowserClient();
    let pending = false;

    const run = async () => {
      if (pending || document.visibilityState !== "visible") return;
      pending = true;
      try {
        await refreshRef.current();
      } finally {
        pending = false;
      }
    };

    let channel: RealtimeChannel | null = null;
    if (supabase) {
      channelCounter += 1;
      channel = supabase
        .channel(`order-updates-${filter ?? "all"}-${channelCounter}`)
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "orders",
            ...(filter ? { filter } : {}),
          },
          () => void run(),
        )
        .subscribe();
    }

    const timer = window.setInterval(() => void run(), pollMs);
    document.addEventListener("visibilitychange", run);
    window.addEventListener("focus", run);
    window.addEventListener("online", run);

    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", run);
      window.removeEventListener("focus", run);
      window.removeEventListener("online", run);
      if (supabase && channel) void supabase.removeChannel(channel);
    };
  }, [filter, pollMs]);
}
