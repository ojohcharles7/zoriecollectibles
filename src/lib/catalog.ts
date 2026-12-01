import { getPublicClient } from "./supabase/public";
import { DEFAULT_PRODUCTS } from "./default-products";
import type { Discount, Product } from "./types";

type Row = Record<string, unknown>;

export function normalizeProduct(row: Row): Product {
  return {
    id: String(row.id ?? ""),
    name: String(row.name ?? ""),
    cat: String(row.cat ?? "Bracelets"),
    price: Number(row.price) || 0,
    stock: Number(row.stock) || 0,
    img: String(row.img ?? ""),
    description: String(row.description ?? row.desc ?? ""),
    sizes: Array.isArray(row.sizes) ? (row.sizes as string[]) : ["One size"],
    tags: Array.isArray(row.tags) ? (row.tags as string[]) : [],
    customizable: Boolean(row.customizable),
    created_at: row.created_at ? String(row.created_at) : undefined,
  };
}

export async function getProducts(): Promise<Product[]> {
  const supabase = getPublicClient();
  if (!supabase) return DEFAULT_PRODUCTS;
  try {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: true });
    if (error || !data || data.length === 0) return DEFAULT_PRODUCTS;
    return data.map((row) => normalizeProduct(row as Row));
  } catch {
    return DEFAULT_PRODUCTS;
  }
}

export async function getProduct(id: string): Promise<Product | null> {
  const supabase = getPublicClient();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("id", id)
        .maybeSingle();
      if (!error && data) return normalizeProduct(data as Row);
    } catch {
      // fall through to defaults
    }
  }
  return DEFAULT_PRODUCTS.find((p) => p.id === id) ?? null;
}

export async function getDiscounts(): Promise<Discount[]> {
  const supabase = getPublicClient();
  if (!supabase) return [];
  try {
    const { data, error } = await supabase
      .from("discounts")
      .select("*")
      .order("created_at", { ascending: true });
    if (error || !data) return [];
    return data.map((row) => ({
      code: String(row.code),
      pct: Number(row.pct) || 0,
      active: Boolean(row.active),
      created_at: row.created_at ? String(row.created_at) : undefined,
    }));
  } catch {
    return [];
  }
}
