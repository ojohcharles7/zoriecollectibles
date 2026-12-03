"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Heart, Menu, Search, ShoppingBag, Sparkles, User, X } from "lucide-react";
import { NAV_LINKS } from "@/lib/constants";
import { useUI } from "@/lib/ui-store";
import { cartCount, useCart } from "@/lib/cart-store";
import { useWishlist } from "@/lib/wishlist-store";
import { useHydrated } from "@/lib/use-hydrated";
import { cn } from "@/lib/utils";
import { naira } from "@/lib/format";
import { ThemeSwitcher } from "./ThemeSwitcher";

const POPULAR_SEARCHES = ["Bracelets", "Pearls", "Custom name", "Gift sets"];

const ICON_BUTTON =
  "flex h-10 w-10 items-center justify-center rounded-full border border-edge/70 bg-surface/55 text-ink transition duration-300 hover:-translate-y-0.5 hover:border-gold/60 hover:text-gold hover:shadow-[0_10px_24px_-16px_rgba(236,156,89,0.9)]";

export function Header({
  deliveryEnabled = true,
  freeDeliveryThreshold = 50_000,
}: {
  deliveryEnabled?: boolean;
  freeDeliveryThreshold?: number;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const items = useCart((s) => s.items);
  const wishIds = useWishlist((s) => s.ids);
  const searchOpen = useUI((s) => s.searchOpen);
  const menuOpen = useUI((s) => s.menuOpen);
  const openCart = useUI((s) => s.openCart);
  const openWishlist = useUI((s) => s.openWishlist);
  const openSearch = useUI((s) => s.openSearch);
  const toggleMenu = useUI((s) => s.toggleMenu);
  const closeAll = useUI((s) => s.closeAll);
  const hydrated = useHydrated();
  const [query, setQuery] = useState("");

  const count = hydrated ? cartCount(items) : 0;
  const wished = hydrated ? wishIds.length : 0;

  function submitSearch(event: FormEvent) {
    event.preventDefault();
    const q = query.trim();
    closeAll();
    router.push(q ? `/shop?q=${encodeURIComponent(q)}` : "/shop");
  }

  return (
    <header className="storefront-only sticky top-0 z-50">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-full bg-gradient-to-b from-page via-page/70 to-transparent" aria-hidden />

      <div className="relative bg-forest-dark">
        <div className="container-page flex h-9 items-center justify-center gap-3 overflow-hidden text-[9px] font-medium uppercase tracking-[0.22em] text-cream/75 sm:text-[10px]">
          <Sparkles size={11} className="hidden shrink-0 text-gold-light sm:block" />
          <span>
            {deliveryEnabled
              ? `Free Lagos delivery from ${naira(freeDeliveryThreshold)}`
              : "Free delivery on every order"}
          </span>
          <span className="bead !h-1 !w-1" />
          <span>Handcrafted in Nigeria</span>
          <span className="hidden sm:inline">
            <span className="bead mr-3 !h-1 !w-1" />
            Gift-ready packaging
          </span>
        </div>
      </div>

      <div className="container-page relative pb-3 pt-3">
        <div className="glass-strong flex h-16 items-center justify-between gap-2 rounded-full pl-2.5 pr-2 sm:h-[72px] sm:pl-4 sm:pr-3">
          <div className="flex min-w-0 items-center gap-1.5 sm:gap-2.5">
            <button
              type="button"
              onClick={toggleMenu}
              className={cn(ICON_BUTTON, "md:hidden")}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X size={19} /> : <Menu size={19} />}
            </button>

            <Link
              href="/"
              onClick={closeAll}
              className="group flex select-none items-center gap-2.5"
            >
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-cream/90 p-1.5 ring-1 ring-gold/25 transition group-hover:ring-gold/50 sm:h-11 sm:w-11">
                <Image
                  src="/logo.png"
                  alt="Zorie Collectibles"
                  width={277}
                  height={197}
                  priority
                  className="h-auto w-full"
                />
              </span>
              <span
                className="serif hidden text-[1.35rem] leading-none tracking-wide text-forest-ink sm:block lg:text-[1.5rem]"
                style={{ letterSpacing: ".02em" }}
              >
                Zorie <span className="italic text-gold">Collectibles</span>
              </span>
            </Link>
          </div>

          <nav className="hidden items-center gap-0.5 text-[11px] font-medium uppercase tracking-[0.13em] md:flex">
            {NAV_LINKS.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "nav-link transition",
                    active
                      ? "bg-gold-pale/70 text-gold"
                      : "text-ink hover:bg-gold-pale/50 hover:text-gold",
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <Link href="/account" aria-label="My Account" title="My Account" className={cn(ICON_BUTTON, "hidden sm:flex")}>
              <User size={18} />
            </Link>
            <button type="button" onClick={openSearch} aria-label="Search" className={ICON_BUTTON}>
              <Search size={18} />
            </button>
            <button
              id="wishlist-trigger"
              type="button"
              onClick={openWishlist}
              aria-label="Wishlist"
              className={cn(ICON_BUTTON, "relative")}
            >
              <Heart size={18} />
              {wished > 0 ? <Badge>{wished}</Badge> : null}
            </button>
            <button
              id="cart-trigger"
              type="button"
              onClick={openCart}
              aria-label="Cart"
              className={cn(ICON_BUTTON, "relative")}
            >
              <ShoppingBag size={18} />
              {count > 0 ? <Badge dark>{count}</Badge> : null}
            </button>
            <span className="mx-0.5 hidden h-5 w-px bg-edge sm:block" />
            <ThemeSwitcher />
          </div>
        </div>

        {menuOpen ? (
          <div className="glass-strong mt-2 overflow-hidden rounded-[26px] p-2 md:hidden">
            <div className="flex flex-col">
              {[...NAV_LINKS, { href: "/account", label: "My Account" }].map((link, index) => {
                const active = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={closeAll}
                    className={cn(
                      "flex items-center justify-between rounded-2xl px-4 py-3 text-sm uppercase tracking-[0.14em] transition",
                      active ? "bg-gold-pale/70 text-gold" : "text-ink hover:bg-gold-pale/45",
                    )}
                  >
                    <span>{link.label}</span>
                    <span className="text-[9px] tracking-[0.2em] text-muted">0{index + 1}</span>
                  </Link>
                );
              })}
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2 px-1 pb-1">
              <Link href="/custom" onClick={closeAll} className="btn btn-gold btn-sm">
                Customize
              </Link>
              <Link href="/track" onClick={closeAll} className="btn btn-outline btn-sm">
                Track Order
              </Link>
            </div>
          </div>
        ) : null}

        {searchOpen ? (
          <div className="glass-strong mt-2 overflow-hidden rounded-[26px] p-5 sm:p-6">
            <form onSubmit={submitSearch} className="mx-auto flex max-w-3xl items-center gap-3">
              <span className="icon-tile !h-10 !w-10 shrink-0 !rounded-xl">
                <Search size={17} />
              </span>
              <input
                autoFocus
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search bracelets, necklaces, pearls…"
                className="!border-0 !bg-transparent px-1 py-2 !shadow-none serif text-lg focus:!outline-none"
              />
              <button
                type="button"
                onClick={closeAll}
                className="shrink-0 text-[11px] uppercase tracking-wideish text-muted transition hover:text-gold"
              >
                Close
              </button>
            </form>
            <div className="mx-auto mt-4 flex max-w-3xl flex-wrap items-center gap-2">
              <span className="text-[10px] uppercase tracking-[0.16em] text-muted">Popular</span>
              {POPULAR_SEARCHES.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => {
                    closeAll();
                    router.push(`/shop?q=${encodeURIComponent(term)}`);
                  }}
                  className="chip !py-1 !text-[10px]"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </header>
  );
}

function Badge({ children, dark }: { children: React.ReactNode; dark?: boolean }) {
  return (
    <span
      className={cn(
        "absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[9px] font-semibold shadow-sm",
        dark
          ? "bg-forest-dark text-cream ring-1 ring-cream/20"
          : "bg-gradient-to-br from-[#f8c99c] to-[#d17c33] text-[#361608] ring-1 ring-white/50",
      )}
    >
      {children}
    </span>
  );
}
