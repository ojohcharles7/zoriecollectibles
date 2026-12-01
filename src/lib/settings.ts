import "server-only";

import { cache } from "react";
import { getPublicClient } from "./supabase/public";
import { STORE } from "./config";
import { phoneDigits } from "./format";
import type { StoreSettings } from "./types";

type Row = Record<string, unknown>;

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  deliveryEnabled: true,
  homeDeliveryFee: 10_000,
  pickupFee: 4_000,
  freeDeliveryThreshold: 50_000,
  whatsapp: STORE.whatsapp,
  phone: STORE.phone,
  address: STORE.address,
};

function numberOr(value: unknown, fallback: number) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 0) return fallback;
  return Math.floor(parsed);
}

function textOr(value: unknown, fallback: string) {
  const text = String(value ?? "").trim();
  return text || fallback;
}

export function normalizeStoreSettings(row?: Row | null): StoreSettings {
  if (!row) return DEFAULT_STORE_SETTINGS;

  return {
    deliveryEnabled:
      row.delivery_enabled === undefined || row.delivery_enabled === null
        ? DEFAULT_STORE_SETTINGS.deliveryEnabled
        : Boolean(row.delivery_enabled),
    homeDeliveryFee: numberOr(row.home_delivery_fee, DEFAULT_STORE_SETTINGS.homeDeliveryFee),
    pickupFee: numberOr(row.pickup_fee, DEFAULT_STORE_SETTINGS.pickupFee),
    freeDeliveryThreshold: numberOr(
      row.free_delivery_threshold,
      DEFAULT_STORE_SETTINGS.freeDeliveryThreshold,
    ),
    whatsapp:
      phoneDigits(textOr(row.whatsapp, DEFAULT_STORE_SETTINGS.whatsapp)) ||
      DEFAULT_STORE_SETTINGS.whatsapp,
    phone: textOr(row.phone, DEFAULT_STORE_SETTINGS.phone),
    address: textOr(row.address, DEFAULT_STORE_SETTINGS.address),
  };
}

/**
 * Read the owner-managed store settings. Falls back to the built-in defaults
 * when Supabase is not configured or the settings table has not been created.
 */
export const getStoreSettings = cache(async (): Promise<StoreSettings> => {
  const supabase = getPublicClient();
  if (!supabase) return DEFAULT_STORE_SETTINGS;

  try {
    const { data, error } = await supabase
      .from("store_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle();
    if (error || !data) return DEFAULT_STORE_SETTINGS;
    return normalizeStoreSettings(data as Row);
  } catch {
    return DEFAULT_STORE_SETTINGS;
  }
});
