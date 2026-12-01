"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { CartItem } from "./types";

type AddInput = {
  id: string;
  name: string;
  price: number;
  img: string;
  qty?: number;
  size?: string;
  note?: string;
};

type CartState = {
  items: CartItem[];
  add: (input: AddInput) => void;
  remove: (key: string) => void;
  setQty: (key: string, qty: number) => void;
  clear: () => void;
  merge: (items: CartItem[]) => void;
  replace: (items: CartItem[]) => void;
};

function clean(items: unknown): CartItem[] {
  if (!Array.isArray(items)) return [];
  return items
    .filter(
      (item): item is CartItem =>
        !!item &&
        typeof item === "object" &&
        typeof (item as CartItem).id === "string" &&
        typeof (item as CartItem).name === "string",
    )
    .map((item) => ({
      key: item.key || `${item.id}|${item.size || ""}`,
      id: item.id,
      qty: Math.max(1, Math.min(99, Number(item.qty) || 1)),
      size: item.size || "",
      note: item.note || "",
      name: item.name,
      price: Number(item.price) || 0,
      img: item.img || "",
    }));
}

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      add: ({ id, name, price, img, qty = 1, size = "", note = "" }) => {
        const key = `${id}|${size}`;
        const items = [...get().items];
        const existing = items.find((item) => item.key === key);
        if (existing) existing.qty = Math.min(99, existing.qty + qty);
        else items.push({ key, id, name, price, img, qty, size, note });
        set({ items });
      },
      remove: (key) => set({ items: get().items.filter((item) => item.key !== key) }),
      setQty: (key, qty) =>
        set({
          items: get().items.map((item) =>
            item.key === key ? { ...item, qty: Math.max(1, Math.min(99, qty)) } : item,
          ),
        }),
      clear: () => set({ items: [] }),
      merge: (incoming) => {
        const items = [...get().items];
        clean(incoming).forEach((next) => {
          const existing = items.find((item) => item.key === next.key);
          if (existing) existing.qty = Math.max(existing.qty, next.qty);
          else items.push(next);
        });
        set({ items });
      },
      replace: (items) => set({ items: clean(items) }),
    }),
    {
      name: "zorie_cart",
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (state) => ({ items: state.items }),
    },
  ),
);

export function cartCount(items: CartItem[]) {
  return items.reduce((sum, item) => sum + item.qty, 0);
}

export function cartSubtotal(items: CartItem[]) {
  return items.reduce((sum, item) => sum + item.price * item.qty, 0);
}
