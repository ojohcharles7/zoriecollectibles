"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import type { Product } from "@/lib/types";
import { useCart } from "@/lib/cart-store";
import { useWishlist } from "@/lib/wishlist-store";
import { useHydrated } from "@/lib/use-hydrated";
import { naira } from "@/lib/format";
import { UsdPrice } from "@/components/providers/CurrencyProvider";
import { fallbackImage } from "@/lib/image-fallback";

export function ProductCard({ product }: { product: Product }) {
  const add = useCart((s) => s.add);
  const toggle = useWishlist((s) => s.toggle);
  const ids = useWishlist((s) => s.ids);
  const hydrated = useHydrated();
  const inWish = hydrated && ids.includes(product.id);
  const soldOut = product.stock <= 0;

  function quickAdd() {
    add({
      id: product.id,
      name: product.name,
      price: product.price,
      img: product.img,
      qty: 1,
      size: product.sizes[0] || "",
    });
    toast.success("Added to bag");
  }

  return (
    <div className="prod-card group">
      <div className="relative">
        <Link
          href={`/product/${product.id}`}
          className="prod-img-wrap block"
          aria-label={product.name}
        >
          <Image
            src={product.img}
            alt={product.name}
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
            className="object-cover"
            onError={(event) => fallbackImage(event.currentTarget, product.id)}
          />
          {product.tags.includes("new") && !soldOut ? (
            <span className="absolute left-3 top-3 z-[1] rounded-full border border-white/50 bg-gradient-to-br from-[#f8c99c] to-[#d17c33] px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-[#361608] shadow-sm backdrop-blur">
              New
            </span>
          ) : null}
          {soldOut ? (
            <span className="absolute left-3 top-3 z-[1] rounded-full border border-white/15 bg-[#1a0b04]/85 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-cream backdrop-blur">
              Sold out
            </span>
          ) : null}
        </Link>
        <button
          type="button"
          onClick={() => toggle(product.id)}
          className="wish-heart"
          aria-label={inWish ? "Remove from wishlist" : "Add to wishlist"}
          aria-pressed={inWish}
        >
          <Heart
            size={15}
            className="text-gold"
            fill={inWish ? "#EC9C59" : "none"}
            strokeWidth={1.6}
          />
        </button>
        {!soldOut ? (
          <button type="button" onClick={quickAdd} className="quick-add">
            Quick Add +
          </button>
        ) : null}
      </div>
      <Link href={`/product/${product.id}`} className="block pt-3">
        <div className="text-[10px] uppercase tracking-[0.16em] text-muted-strong">
          {product.cat}
        </div>
        <div className="serif mt-0.5 text-lg leading-snug text-ink transition group-hover:text-gold">
          {product.name}
        </div>
        <div className="mt-1 flex flex-wrap items-baseline gap-x-2 text-sm text-gold">
          <span>{naira(product.price)}</span>
          <UsdPrice ngn={product.price} className="text-[11px] font-normal text-muted-strong" />
        </div>
      </Link>
    </div>
  );
}
