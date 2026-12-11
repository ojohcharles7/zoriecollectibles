"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, Minus, Plus, ShoppingBag, Truck, X } from "lucide-react";
import { toast } from "sonner";
import { useUI } from "@/lib/ui-store";
import { cartSubtotal, useCart } from "@/lib/cart-store";
import { useWishlist } from "@/lib/wishlist-store";
import { useProducts } from "@/lib/use-products";
import { naira } from "@/lib/format";
import { UsdPrice } from "@/components/providers/CurrencyProvider";
import { fallbackImage } from "@/lib/image-fallback";
import { cn } from "@/lib/utils";
import type { StoreDeliverySettings } from "@/lib/types";

export function Overlays({ delivery }: { delivery: StoreDeliverySettings }) {
  const cartOpen = useUI((s) => s.cartOpen);
  const wishlistOpen = useUI((s) => s.wishlistOpen);
  const closeAll = useUI((s) => s.closeAll);
  const anyOpen = cartOpen || wishlistOpen;

  useEffect(() => {
    if (!anyOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [anyOpen]);

  return (
    <>
      <div
        className={cn("overlay", anyOpen && "open")}
        onClick={closeAll}
        aria-hidden
      />
      <CartDrawer delivery={delivery} />
      <WishlistDrawer />
    </>
  );
}

function DrawerHeader({
  title,
  subtitle,
  onClose,
}: {
  title: string;
  subtitle?: string;
  onClose: () => void;
}) {
  return (
      <div className="flex items-start justify-between border-b border-edge-soft px-6 py-5">
      <div>
        <h3 className="serif text-2xl leading-none text-forest-ink">{title}</h3>
        {subtitle ? (
          <div className="mt-2 flex items-center gap-2">
            <span className="bead !h-1.5 !w-1.5" />
            <span className="text-[10px] uppercase tracking-wideish text-gold">{subtitle}</span>
          </div>
        ) : null}
      </div>
      <button
        type="button"
        onClick={onClose}
        className="flex h-9 w-9 items-center justify-center rounded-full border border-edge bg-surface/60 text-muted-strong transition hover:-rotate-90 hover:border-gold hover:text-gold"
        aria-label="Close"
      >
        <X size={16} />
      </button>
    </div>
  );
}

function ShippingProgress({
  subtotal,
  delivery,
}: {
  subtotal: number;
  delivery: StoreDeliverySettings;
}) {
  if (!delivery.deliveryEnabled) {
    return (
      <div className="rounded-2xl border border-edge-soft bg-surface/55 px-4 py-3">
        <div className="flex items-center gap-2 text-[11px] text-forest-ink">
          <Truck size={14} className="text-gold" />
          <span>Delivery is on us — every order ships free</span>
        </div>
      </div>
    );
  }

  const threshold = Math.max(0, delivery.freeDeliveryThreshold);
  const remaining = Math.max(0, threshold - subtotal);
  const progress = threshold > 0 ? Math.min(100, Math.round((subtotal / threshold) * 100)) : 100;

  return (
    <div className="rounded-2xl border border-edge-soft bg-surface/55 px-4 py-3">
      <div className="flex items-center gap-2 text-[11px] text-muted-strong">
        <Truck size={14} className="text-gold" />
        {remaining > 0 ? (
          <span>
            You&apos;re <b className="text-forest-ink">{naira(remaining)}</b>
            <UsdPrice ngn={remaining} className="ml-1 text-[10px] text-muted" /> away from free Lagos
            delivery
          </span>
        ) : (
          <span className="text-forest-ink">You&apos;ve unlocked free Lagos delivery</span>
        )}
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-edge-soft">
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#f8c99c] via-[#ec9c59] to-[#d17c33] transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}

function useDrawerFocus(open: boolean, triggerId: string) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (open) return;
    const node = ref.current;
    if (node && node.contains(document.activeElement)) {
      document.getElementById(triggerId)?.focus();
    }
  }, [open, triggerId]);

  return ref;
}

function CartDrawer({ delivery }: { delivery: StoreDeliverySettings }) {
  const open = useUI((s) => s.cartOpen);
  const closeAll = useUI((s) => s.closeAll);
  const items = useCart((s) => s.items);
  const remove = useCart((s) => s.remove);
  const setQty = useCart((s) => s.setQty);
  const subtotal = cartSubtotal(items);
  const itemCount = items.reduce((sum, item) => sum + item.qty, 0);
  const ref = useDrawerFocus(open, "cart-trigger");

  return (
    <aside
      ref={ref}
      className={cn("drawer", open && "open")}
      inert={!open}
      aria-label="Shopping bag"
    >
      <DrawerHeader
        title="Your Bag"
        subtitle={itemCount > 0 ? `${itemCount} ${itemCount === 1 ? "piece" : "pieces"} selected` : "Handcrafted with care"}
        onClose={closeAll}
      />

      <div className="flex-1 overflow-y-auto overscroll-contain px-6 py-4">
        {items.length === 0 ? (
          <div className="flex flex-col items-center py-16 text-center">
            <span className="icon-tile mb-5 !h-16 !w-16 !rounded-2xl">
              <ShoppingBag size={26} />
            </span>
            <p className="serif text-xl text-forest-ink">Your bag is empty</p>
            <p className="mt-1.5 max-w-[220px] text-sm text-muted-strong">
              Find a piece that speaks to your story.
            </p>
            <Link href="/shop" onClick={closeAll} className="btn btn-gold btn-sm mt-6">
              Continue shopping
            </Link>
          </div>
        ) : (
          <>
            <ShippingProgress subtotal={subtotal} delivery={delivery} />
            <div className="mt-2">
              {items.map((item) => (
                <div key={item.key} className="flex gap-4 border-b border-edge-soft py-5">
                  <Image
                    src={item.img}
                    alt={item.name}
                    width={80}
                    height={96}
                    className="h-24 w-20 flex-shrink-0 rounded-xl border border-edge-soft object-cover"
                    onError={(event) => fallbackImage(event.currentTarget, item.id)}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between gap-2">
                      <div className="serif text-lg leading-snug">{item.name}</div>
                      <button
                        type="button"
                        onClick={() => remove(item.key)}
                        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-edge text-muted-strong transition hover:border-red-300 hover:text-red-500"
                        aria-label="Remove"
                      >
                        <X size={12} />
                      </button>
                    </div>
                    {item.size ? <div className="mt-0.5 text-xs text-muted">{item.size}</div> : null}
                    {item.note ? (
                      <div className="mt-0.5 text-xs italic text-muted">&quot;{item.note}&quot;</div>
                    ) : null}
                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          className="qty-btn"
                          onClick={() => setQty(item.key, item.qty - 1)}
                          aria-label="Decrease"
                        >
                          <Minus size={13} />
                        </button>
                        <span className="w-5 text-center text-sm tabular-nums">{item.qty}</span>
                        <button
                          type="button"
                          className="qty-btn"
                          onClick={() => setQty(item.key, item.qty + 1)}
                          aria-label="Increase"
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-semibold tabular-nums text-forest-ink">
                          {naira(item.price * item.qty)}
                        </div>
                        <UsdPrice
                          ngn={item.price * item.qty}
                          className="block text-[11px] tabular-nums text-muted-strong"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      <div className="border-t border-edge-soft bg-surface/70 px-6 py-5 backdrop-blur">
        <div className="mb-1 flex items-end justify-between gap-3">
          <span className="text-xs uppercase tracking-wideish text-muted">Subtotal</span>
          <span className="text-right">
            <span className="serif text-2xl text-forest-ink">{naira(subtotal)}</span>
            <UsdPrice
              ngn={subtotal}
              className="block text-[11px] tabular-nums text-muted-strong"
            />
          </span>
        </div>
        <p className="mb-4 text-[11px] text-muted-strong">
          Delivery calculated at checkout · Secure transfer payment
        </p>
        <Link
          href="/checkout"
          onClick={closeAll}
          className={cn(
            "btn btn-gold w-full",
            items.length === 0 && "pointer-events-none opacity-50",
          )}
        >
          Checkout
        </Link>
        <button type="button" onClick={closeAll} className="btn btn-outline mt-3 w-full text-sm">
          Continue Shopping
        </button>
      </div>
    </aside>
  );
}

function WishlistDrawer() {
  const open = useUI((s) => s.wishlistOpen);
  const closeAll = useUI((s) => s.closeAll);
  const ids = useWishlist((s) => s.ids);
  const toggle = useWishlist((s) => s.toggle);
  const add = useCart((s) => s.add);
  const { products } = useProducts();
  const wished = products.filter((product) => ids.includes(product.id));
  const ref = useDrawerFocus(open, "wishlist-trigger");

  return (
    <aside
      ref={ref}
      className={cn("drawer", open && "open")}
      inert={!open}
      aria-label="Wishlist"
    >
      <DrawerHeader
        title="Wishlist"
        subtitle={wished.length > 0 ? `${wished.length} saved` : "Your saved pieces"}
        onClose={closeAll}
      />
      <div className="flex-1 overflow-y-auto overscroll-contain px-6 py-4">
        {wished.length === 0 ? (
          <div className="flex flex-col items-center py-16 text-center">
            <span className="icon-tile mb-5 !h-16 !w-16 !rounded-2xl">
              <Heart size={26} />
            </span>
            <p className="serif text-xl text-forest-ink">Nothing saved yet</p>
            <p className="mt-1.5 max-w-[220px] text-sm text-muted-strong">
              Tap the heart on any piece to keep it here.
            </p>
            <Link href="/shop" onClick={closeAll} className="btn btn-gold btn-sm mt-6">
              Browse the collection
            </Link>
          </div>
        ) : (
          wished.map((product) => (
            <div key={product.id} className="flex gap-4 border-b border-edge-soft py-4">
              <Link href={`/product/${product.id}`} onClick={closeAll} className="shrink-0">
                <Image
                  src={product.img}
                  alt={product.name}
                  width={80}
                  height={96}
                  className="h-24 w-20 rounded-xl border border-edge-soft object-cover"
                  onError={(event) => fallbackImage(event.currentTarget, product.id)}
                />
              </Link>
              <div className="min-w-0 flex-1">
                <Link
                  href={`/product/${product.id}`}
                  onClick={closeAll}
                  className="serif text-lg leading-tight"
                >
                  {product.name}
                </Link>
                <div className="mt-1 flex flex-wrap items-baseline gap-x-2 text-sm text-gold">
                  <span>{naira(product.price)}</span>
                  <UsdPrice ngn={product.price} className="text-[11px] font-normal text-muted-strong" />
                </div>
                <div className="mt-2 flex gap-3 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      add({
                        id: product.id,
                        name: product.name,
                        price: product.price,
                        img: product.img,
                        qty: 1,
                        size: product.sizes[0] || "",
                      });
                      toast.success("Added to bag");
                    }}
                    className="font-medium text-forest-ink underline underline-offset-2"
                  >
                    Add to bag
                  </button>
                  <button
                    type="button"
                    onClick={() => toggle(product.id)}
                    className="text-muted-strong underline underline-offset-2"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </aside>
  );
}
