"use client";

import { useEffect } from "react";
import { toast } from "sonner";

const RELOAD_KEY = "zorie:reloaded-version";
const TOAST_ID = "app-update";
const CHECK_INTERVAL_MS = 60_000;

/** True when a visible form holds values the user has not submitted yet. */
function hasUnsavedInput() {
  const fields = document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>(
    "input, textarea, select",
  );
  for (const field of fields) {
    if (field instanceof HTMLInputElement) {
      if (["hidden", "submit", "button", "checkbox", "radio", "file", "range"].includes(field.type)) {
        continue;
      }
      if (field.value && field.value !== field.defaultValue) return true;
    } else if (field instanceof HTMLTextAreaElement) {
      if (field.value && field.value !== field.defaultValue) return true;
    } else if (field instanceof HTMLSelectElement && field.selectedIndex > 0) {
      return true;
    }
  }
  return false;
}

/**
 * Detects when a newer deployment is serving the site and gets the tab off the
 * stale bundle. Checks on focus/visibility and once a minute while open.
 */
export function VersionWatcher({ version }: { version: string }) {
  useEffect(() => {
    if (version === "dev" || typeof window === "undefined") return;

    let cancelled = false;
    let inFlight = false;
    let registration: ServiceWorkerRegistration | null = null;

    const reloadNow = (nextVersion: string) => {
      if (cancelled) return;
      sessionStorage.setItem(RELOAD_KEY, nextVersion);
      window.location.reload();
    };

    const notify = (nextVersion: string) => {
      if (cancelled) return;

      // Nobody is looking and nothing is half-typed: swap in the new version
      // now so it is ready when they come back. The sessionStorage marker
      // guarantees this can never reload in a loop.
      if (document.visibilityState === "hidden") {
        if (!hasUnsavedInput() && sessionStorage.getItem(RELOAD_KEY) !== nextVersion) {
          reloadNow(nextVersion);
          return;
        }
      }

      if (sessionStorage.getItem(RELOAD_KEY) === nextVersion) return;

      toast.info("A new version of Zorie is available.", {
        id: TOAST_ID,
        description: "Refresh to see the latest pieces and fixes.",
        duration: Infinity,
        action: { label: "Refresh", onClick: () => reloadNow(nextVersion) },
      });
    };

    const checkVersion = async () => {
      if (cancelled || inFlight) return;
      inFlight = true;
      try {
        const response = await fetch(`/api/version?ts=${Date.now()}`, {
          cache: "no-store",
          headers: { "Cache-Control": "no-cache" },
        });
        if (!response.ok) return;
        const data = (await response.json()) as { version?: string };
        if (data.version && data.version !== version) notify(data.version);
      } catch {
        // Offline or transient failure: try again on the next tick.
      } finally {
        inFlight = false;
      }
    };

    const onWake = () => {
      void checkVersion();
      if (registration) void registration.update().catch(() => {});
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") void checkVersion();
    };

    void checkVersion();
    const timer = window.setInterval(onWake, CHECK_INTERVAL_MS);
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", onWake);
    window.addEventListener("online", onWake);

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js", { updateViaCache: "none" })
        .then((reg) => {
          registration = reg;
          return reg.update().catch(() => {});
        })
        .catch(() => {});
    }

    return () => {
      cancelled = true;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", onWake);
      window.removeEventListener("online", onWake);
    };
  }, [version]);

  return null;
}
