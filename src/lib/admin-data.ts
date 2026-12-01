import "server-only";

import { getServerSupabase } from "./supabase/server";
import { getAdminClient } from "./supabase/admin";
import { getPublicClient } from "./supabase/public";
import { normalizeProduct } from "./catalog";
import {
  DEFAULT_STORE_SETTINGS,
  normalizeStoreSettings,
} from "./settings";
import type { Discount, Order, Product, SignupUser, StoreSettings } from "./types";

type Row = Record<string, unknown>;

async function adminDb() {
  return getAdminClient() ?? (await getServerSupabase());
}

export function normalizeOrder(row: Row): Order {
  return {
    id: String(row.id ?? ""),
    date: String(row.date ?? row.created_at ?? new Date().toISOString()),
    customer: (row.customer as Order["customer"]) || {
      name: "",
      phone: "",
      email: "",
      address: "",
      city: "",
      method: "",
    },
    items: Array.isArray(row.items) ? (row.items as Order["items"]) : [],
    subtotal: Number(row.subtotal) || 0,
    discount: Number(row.discount) || 0,
    delivery: Number(row.delivery) || 0,
    total: Number(row.total) || 0,
    paymethod: String(row.paymethod ?? row.payMethod ?? ""),
    payref: String(row.payref ?? row.payRef ?? ""),
    status: (row.status as Order["status"]) || "Being Handcrafted",
    user_id: row.user_id ? String(row.user_id) : null,
    created_at: row.created_at ? String(row.created_at) : undefined,
  };
}

export async function getAdminOrders(): Promise<Order[]> {
  const supabase = await adminDb();
  if (!supabase) return [];
  const { data } = await supabase
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });
  return (data || []).map((row) => normalizeOrder(row as Row));
}

export async function getAdminProducts(): Promise<Product[]> {
  const supabase = await adminDb();
  if (!supabase) return [];
  const { data } = await supabase
    .from("products")
    .select("*")
    .order("created_at", { ascending: true });
  return (data || []).map((row) => normalizeProduct(row as Row));
}

export async function getAdminDiscounts(): Promise<Discount[]> {
  const supabase = await adminDb();
  if (!supabase) return [];
  const { data } = await supabase
    .from("discounts")
    .select("*")
    .order("created_at", { ascending: true });
  return (data || []).map((row) => ({
    code: String(row.code),
    pct: Number(row.pct) || 0,
    active: Boolean(row.active),
    created_at: row.created_at ? String(row.created_at) : undefined,
  }));
}

export async function getAdminSubscribers(): Promise<string[]> {
  const supabase = await adminDb();
  if (!supabase) return [];
  const { data } = await supabase
    .from("subscribers")
    .select("email")
    .order("created_at", { ascending: true });
  return (data || []).map((row) => String(row.email));
}

export async function getAdminSignupUsers(): Promise<SignupUser[]> {
  const supabase = await adminDb();
  if (!supabase) return [];
  const { data } = await supabase
    .from("signup_users")
    .select("*")
    .order("created_at", { ascending: false });
  return (data || []) as SignupUser[];
}

export async function getAdminOrder(id: string): Promise<Order | null> {
  const supabase = await adminDb();
  if (!supabase) return null;
  const { data } = await supabase.from("orders").select("*").eq("id", id).maybeSingle();
  return data ? normalizeOrder(data as Row) : null;
}

export async function getAdminStoreSettings(): Promise<StoreSettings> {
  // Settings are publicly readable, so prefer the anonymous client. This keeps
  // the admin form working even if the service-role key is unavailable.
  const supabase = getPublicClient() ?? (await adminDb());
  if (!supabase) return DEFAULT_STORE_SETTINGS;
  const { data } = await supabase
    .from("store_settings")
    .select("*")
    .eq("id", 1)
    .maybeSingle();
  return normalizeStoreSettings(data as Row);
}
