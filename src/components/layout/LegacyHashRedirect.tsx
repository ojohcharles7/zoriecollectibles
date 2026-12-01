"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

const ROUTE_MAP: Record<string, string> = {
  home: "/",
  shop: "/shop",
  about: "/about",
  custom: "/custom",
  checkout: "/checkout",
  track: "/track",
  account: "/account",
  faq: "/faq",
  contact: "/contact",
  admin: "/admin",
};

/** Maps the old hash-based URLs (/#shop?cat=…) to the new App Router paths. */
export function LegacyHashRedirect() {
  const router = useRouter();

  useEffect(() => {
    const raw = window.location.hash.replace(/^#/, "");
    if (!raw) return;
    const [route, query] = raw.split("?");
    const params = new URLSearchParams(query || "");

    let target = "";
    if (route === "product") {
      target = `/product/${encodeURIComponent(params.get("id") || "")}`;
    } else if (route === "order") {
      target = `/account/orders/${encodeURIComponent(params.get("id") || "")}`;
    } else if (route === "policies") {
      target = `/policies/${encodeURIComponent(params.get("page") || "shipping")}`;
    } else if (route === "opay-callback") {
      target = `/payment/opay/callback?ref=${encodeURIComponent(params.get("ref") || "")}`;
    } else if (ROUTE_MAP[route]) {
      const search = params.toString();
      target = ROUTE_MAP[route] + (search ? `?${search}` : "");
    }

    if (target) {
      window.history.replaceState(null, "", window.location.pathname);
      router.replace(target);
    }
  }, [router]);

  return null;
}
