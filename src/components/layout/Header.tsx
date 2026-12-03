"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Heart, Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { NAV_LINKS } from "@/lib/constants";
import { useUI } from "@/lib/ui-store";
import { cartCount, useCart } from "@/lib/cart-store";
import { useWishlist } from "@/lib/wishlist-store";
import { useHydrated } from "@/lib/use-hydrated";
import { cn } from "@/lib/utils";
import { naira } from "@/lib/format";
import { ThemeSwitcher } from "./ThemeSwitcher";
import { SantaHat } from "./SantaHat";

const POPULAR_SEARCHES = ["Bracelets", "Pearls", "Custom name", "Gift sets"];

export function Header({
  deliveryEnabled = true,
  freeDeliveryThreshold = 50_000,
  christmas = false,
}: {
  deliveryEnabled?: boolean;
  freeDeliveryThreshold?: number;
  christmas?: boolean;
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
      <div className="bg-forest-dark text-cream/85">
        <div className="container-page flex h-9 items-center justify-center gap-3 overflow-hidden text-[9.5px] font-medium uppercase tracking-[0.2em] sm:text-[10px]">
          <span className="hidden sm:inline">
            {deliveryEnabled
              ? `Free Lagos delivery from ${naira(freeDeliveryThreshold)}`
              : "Free delivery on every order"}
          </span>
          <span className="bead hidden !h-1 !w-1 sm:inline-block" />
          <span>Handcrafted in Nigeria</span>
          <span className="bead !h-1 !w-1" />
          <span className="hidden sm:inline">Gift-ready packaging</span>
        </div>
      </div>

      <div className="border-b border-edge bg-page/85 backdrop-blur-md supports-[backdrop-filter]:bg-page/75">
        <div className="container-page flex h-16 items-center justify-between gap-3 sm:h-[76px]">
          <button
            type="button"
            onClick={toggleMenu}
            className="flex h-10 w-10 -ml-1 items-center justify-center rounded-full text-forest-ink transition hover:bg-gold-pale md:hidden"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>

          <Link
            href="/"
            onClick={closeAll}
            className="-ml-1 flex select-none flex-col items-center gap-0.5 sm:-ml-2 sm:flex-row sm:gap-2.5"
          >
            <span className="relative inline-flex shrink-0">
              <Image
                src="/logo.png"
                alt="Zorie Collectibles"
                width={277}
                height={197}
                priority
                className="h-6 w-auto sm:h-11"
              />
              {christmas ? (
                <SantaHat className="pointer-events-none absolute inset-0 h-full w-full" />
              ) : null}
            </span>
            <span
              className="serif text-[13px] leading-none tracking-wide text-forest-ink sm:text-2xl lg:text-[1.7rem]"
              style={{ letterSpacing: ".03em" }}
            >
              Zorie <span className="italic text-gold">Collectibles</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-7 text-[12px] uppercase tracking-[0.1em] md:flex">
            {NAV_LINKS.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "nav-link py-2 transition",
                    active ? "text-gold" : "text-ink hover:text-gold",
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-3 sm:gap-4">
            <Link
              href="/account"
              aria-label="My Account"
              title="My Account"
              className="hidden h-9 w-9 items-center justify-center rounded-full transition hover:bg-gold-pale hover:text-gold sm:flex"
            >
              <User size={19} />
            </Link>
            <button
              type="button"
              onClick={openSearch}
              aria-label="Search"
              className="flex h-9 w-9 items-center justify-center rounded-full transition hover:bg-gold-pale hover:text-gold"
            >
              <Search size={19} />
            </button>
            <button
              id="wishlist-trigger"
              type="button"
              onClick={openWishlist}
              aria-label="Wishlist"
              className="relative flex h-9 w-9 items-center justify-center rounded-full transition hover:bg-gold-pale hover:text-gold"
            >
              <Heart size={19} />
              {wished > 0 ? <Badge>{wished}</Badge> : null}
            </button>
            <button
              id="cart-trigger"
              type="button"
              onClick={openCart}
              aria-label="Cart"
              className="relative flex h-9 w-9 items-center justify-center rounded-full transition hover:bg-gold-pale hover:text-gold"
            >
              <ShoppingBag size={19} />
              {count > 0 ? <Badge dark>{count}</Badge> : null}
            </button>
            <span className="hidden h-5 w-px bg-edge sm:block" />
            <ThemeSwitcher />
          </div>
        </div>
      </div>

      {menuOpen ? (
        <div className="max-h-[calc(100dvh-6.25rem)] overflow-y-auto border-b border-edge bg-page md:hidden">
          <div className="container-page py-5">
            <div className="flex flex-col divide-y divide-edge-soft">
              {[...NAV_LINKS, { href: "/account", label: "My Account" }].map((link, index) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={closeAll}
                  className="flex items-center justify-between py-3.5 text-sm uppercase tracking-[0.12em]"
                >
                  <span className={cn(pathname === link.href && "text-gold")}>{link.label}</span>
                  <span className="text-[10px] text-muted">0{index + 1}</span>
                </Link>
              ))}
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <Link href="/custom" onClick={closeAll} className="btn btn-gold btn-sm">
                Customize
              </Link>
              <Link href="/track" onClick={closeAll} className="btn btn-outline btn-sm">
                Track Order
              </Link>
            </div>
          </div>
        </div>
      ) : null}

      {searchOpen ? (
        <div className="border-b border-edge bg-surface">
          <div className="container-page py-5">
            <form onSubmit={submitSearch} className="mx-auto flex max-w-3xl items-center gap-3">
              <Search size={19} className="shrink-0 text-gold" />
              <input
                autoFocus
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search bracelets, necklaces, pearls…"
                className="!border-0 !border-b !border-edge !bg-transparent px-1 py-2 text-lg serif focus:!border-gold focus:!outline-none"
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
        </div>
      ) : null}
    </header>
  );
}

function Badge({ children, dark }: { children: React.ReactNode; dark?: boolean }) {
  return (
    <span
      className={cn(
        "absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[9px] font-semibold text-white",
        dark ? "bg-forest-dark" : "bg-gold",
      )}
    >
      {children}
    </span>
  );
}
