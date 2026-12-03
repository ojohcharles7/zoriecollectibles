export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://zoriecollectibles.com"
).replace(/\/$/, "");

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

export const OPAY = {
  enabled: (process.env.NEXT_PUBLIC_OPAY_ENABLED ?? "true") !== "false",
  accountNumber: process.env.NEXT_PUBLIC_OPAY_ACCOUNT_NUMBER || "6105601005",
  accountName: process.env.NEXT_PUBLIC_OPAY_ACCOUNT_NAME || "Zorie Collectibles",
};

export const PAYSTACK_PUBLIC_KEY =
  process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY || "";

export const STORE = {
  name: "Zorie Collectibles",
  email: "zoriecollectibles@gmail.com",
  phone: "+234 816 957 7178",
  whatsapp: "2348169577178",
  instagram: "https://www.instagram.com/zories_collectibles?stkn=bWQyeHFpbzVwY3A1",
  facebook: "https://www.facebook.com/share/1DeUiccPGU/",
  twitter: "https://x.com/chibuzookorie8",
  tiktok: "https://vm.tiktok.com/ZS9A8nQbWyvmf-q4vCC/",
  address: "Lagos, Nigeria",
};

/**
 * Holiday sale banner copy. The `code` shown to customers must match an active
 * code created in Admin → Discounts with percentage `pct`.
 */
export const PROMO = {
  code: "HOLIDAY5",
  pct: 5,
  startLabel: "3rd December",
  endLabel: "23rd December",
};

export const isSupabaseConfigured = Boolean(
  SUPABASE_URL &&
    SUPABASE_ANON_KEY &&
    !/YOUR-/.test(SUPABASE_URL + SUPABASE_ANON_KEY),
);
