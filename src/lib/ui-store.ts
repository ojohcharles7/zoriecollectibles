"use client";

import { create } from "zustand";

type UIState = {
  cartOpen: boolean;
  wishlistOpen: boolean;
  searchOpen: boolean;
  menuOpen: boolean;
  quickView: string | null;
  openCart: () => void;
  openWishlist: () => void;
  openSearch: () => void;
  toggleMenu: () => void;
  setQuickView: (id: string | null) => void;
  closeAll: () => void;
};

export const useUI = create<UIState>((set) => ({
  cartOpen: false,
  wishlistOpen: false,
  searchOpen: false,
  menuOpen: false,
  quickView: null,
  openCart: () =>
    set({ cartOpen: true, wishlistOpen: false, searchOpen: false, menuOpen: false }),
  openWishlist: () =>
    set({ wishlistOpen: true, cartOpen: false, searchOpen: false, menuOpen: false }),
  openSearch: () =>
    set({ searchOpen: true, cartOpen: false, wishlistOpen: false, menuOpen: false }),
  toggleMenu: () => set((state) => ({ menuOpen: !state.menuOpen })),
  setQuickView: (id) => set({ quickView: id }),
  closeAll: () =>
    set({
      cartOpen: false,
      wishlistOpen: false,
      searchOpen: false,
      menuOpen: false,
      quickView: null,
    }),
}));
