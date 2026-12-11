import "server-only";

import { cache } from "react";
import { getPublicClient } from "./supabase/public";
import { STORE } from "./config";
import { phoneDigits } from "./format";
import type { DeliveryMethod, StoreSettings } from "./types";

type Row = Record<string, unknown>;

// The default list mirrors the legacy home/pickup fees so stores that have not
// run the delivery_methods migration keep charging the same amounts.
export const DEFAULT_DELIVERY_METHODS: DeliveryMethod[] = [
  { label: "Home Delivery", fee: 10_000, enabled: true },
  { label: "Pickup — Aba", fee: 4_000, enabled: true },
  { label: "Pickup — Abuja", fee: 6_000, enabled: true },
  { label: "Pickup — Asaba", fee: 5_000, enabled: true },
  { label: "Pickup — Enugu", fee: 5_000, enabled: true },
  { label: "Pickup — Lagos", fee: 6_000, enabled: true },
  { label: "Pickup — Owerri", fee: 4_000, enabled: true },
  { label: "Pickup — Port Harcourt", fee: 5_000, enabled: true },
];

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  deliveryEnabled: true,
  deliveryMethods: DEFAULT_DELIVERY_METHODS,
  freeDeliveryThreshold: 50_000,
  whatsapp: STORE.whatsapp,
  phone: STORE.phone,
  address: STORE.address,
  usdRate: 1_600,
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

// Positive money-like values that keep up to two decimals (e.g. an FX rate).
function decimalOr(value: unknown, fallback: number) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) return fallback;
  return Math.round(parsed * 100) / 100;
}

function normalizeDeliveryMethods(value: unknown): DeliveryMethod[] {
  if (!Array.isArray(value)) return DEFAULT_DELIVERY_METHODS;

  const seen = new Set<string>();
  const methods: DeliveryMethod[] = [];
  for (const entry of value) {
    if (!entry || typeof entry !== "object") continue;
    const row = entry as Row;
    const label = String(row.label ?? "").trim().slice(0, 60);
    const key = label.toLowerCase();
    if (!label || seen.has(key)) continue;
    seen.add(key);
    methods.push({
      label,
      fee: numberOr(row.fee, 0),
      enabled:
        row.enabled === undefined || row.enabled === null ? true : Boolean(row.enabled),
    });
  }

  return methods.length ? methods : DEFAULT_DELIVERY_METHODS;
}

// Older rows only have the two flat fees; spread those into the city list so
// nothing the owner already configured is lost.
function legacyDeliveryMethods(row: Row): DeliveryMethod[] {
  const homeFee = numberOr(row.home_delivery_fee, 10_000);
  const pickupFee = numberOr(row.pickup_fee, 4_000);
  return DEFAULT_DELIVERY_METHODS.map((method) => ({
    ...method,
    fee: method.label === "Home Delivery" ? homeFee : pickupFee,
  }));
}

export function normalizeStoreSettings(row?: Row | null): StoreSettings {
  if (!row) return DEFAULT_STORE_SETTINGS;

  return {
    deliveryEnabled:
      row.delivery_enabled === undefined || row.delivery_enabled === null
        ? DEFAULT_STORE_SETTINGS.deliveryEnabled
        : Boolean(row.delivery_enabled),
    deliveryMethods:
      row.delivery_methods === undefined || row.delivery_methods === null
        ? legacyDeliveryMethods(row)
        : normalizeDeliveryMethods(row.delivery_methods),
    freeDeliveryThreshold: numberOr(
      row.free_delivery_threshold,
      DEFAULT_STORE_SETTINGS.freeDeliveryThreshold,
    ),
    whatsapp:
      phoneDigits(textOr(row.whatsapp, DEFAULT_STORE_SETTINGS.whatsapp)) ||
      DEFAULT_STORE_SETTINGS.whatsapp,
    phone: textOr(row.phone, DEFAULT_STORE_SETTINGS.phone),
    address: textOr(row.address, DEFAULT_STORE_SETTINGS.address),
    usdRate: decimalOr(row.usd_rate, DEFAULT_STORE_SETTINGS.usdRate),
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
