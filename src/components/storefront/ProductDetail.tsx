"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, Minus, Plus, ShieldCheck, ShoppingBag, Sparkles, Truck } from "lucide-react";
import { toast } from "sonner";
import type { Product } from "@/lib/types";
import { useCart } from "@/lib/cart-store";
import { useWishlist } from "@/lib/wishlist-store";
import { naira } from "@/lib/format";
import { UsdPrice } from "@/components/providers/CurrencyProvider";
import { cn } from "@/lib/utils";
import { fallbackImage } from "@/lib/image-fallback";
import { Accordion } from "@/components/ui/Accordion";

export function ProductDetail({ product }: { product: Product }) {
  const router = useRouter();
  const add = useCart((s) => s.add);
  const toggle = useWishlist((s) => s.toggle);
  const ids = useWishlist((s) => s.ids);
  const [size, setSize] = useState(product.sizes[0] || "");
  const [note, setNote] = useState("");
  const [qty, setQty] = useState(1);
  const inWish = ids.includes(product.id);
  const soldOut = product.stock <= 0;

  function addToBag(buyNow = false) {
    if (soldOut) {
      toast.error("This piece is sold out.");
      return;
    }
    add({
      id: product.id,
      name: product.name,
      price: product.price,
      img: product.img,
      qty,
      size,
      note: product.customizable ? note : "",
    });
    if (buyNow) {
      router.push("/checkout");
    } else {
      toast.success("Added to bag");
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-2 lg:gap-14">
      <div className="lg:sticky lg:top-28 lg:self-start">
        <div className="relative">
          <div
            aria-hidden
            className="pointer-events-none absolute -inset-3 rounded-[2rem] border border-gold/25"
          />
          <div className="group relative aspect-[4/5] overflow-hidden rounded-[1.7rem] border border-frame/70 bg-surface-soft shadow-[0_36px_80px_-48px_rgba(54,22,8,0.55)] sm:aspect-square lg:aspect-[4/5]">
            <Image
              src={product.img}
              alt={product.name}
              fill
              priority
              sizes="(min-width: 1024px) 46vw, 100vw"
              className="object-cover transition duration-700 group-hover:scale-[1.04]"
              onError={(event) => fallbackImage(event.currentTarget, product.id)}
            />
            {soldOut ? (
              <span className="absolute left-4 top-4 rounded-full border border-white/15 bg-[#1a0b04]/85 px-3 py-1.5 text-[10px] uppercase tracking-[0.14em] text-cream backdrop-blur">
                Sold out
              </span>
            ) : null}
            {product.customizable ? (
              <span className="absolute right-4 top-4 rounded-full border border-white/20 bg-gradient-to-br from-[#f8c99c] to-[#d17c33] px-3 py-1.5 text-[10px] uppercase tracking-[0.14em] text-[#361608] shadow-sm backdrop-blur">
                Personalizable
              </span>
            ) : null}
          </div>
        </div>

        <div className="glass mt-4 grid grid-cols-3 gap-2 text-[10px] uppercase tracking-[0.1em] text-muted-strong">
          <span className="flex items-center justify-center gap-1.5 rounded-2xl py-2.5">
            <Sparkles size={13} className="text-gold" /> Handmade
          </span>
          <span className="flex items-center justify-center gap-1.5 rounded-2xl py-2.5">
            <Truck size={13} className="text-gold" /> Nationwide
          </span>
          <span className="flex items-center justify-center gap-1.5 rounded-2xl py-2.5">
            <ShieldCheck size={13} className="text-gold" /> Secure
          </span>
        </div>
      </div>

      <div className="pt-1">
        <div className="mb-2 text-[10px] uppercase tracking-[0.18em] text-muted-strong">
          {product.cat}
        </div>
        <h1 className="serif text-3xl leading-tight sm:text-4xl">{product.name}</h1>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <span className="serif text-2xl text-gold">{naira(product.price)}</span>
          <UsdPrice ngn={product.price} className="text-sm text-muted-strong" />
          <span
            className={cn(
              "rounded-full px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.12em]",
              soldOut
                ? "bg-[#1a0b04] text-cream"
                : "border border-gold/30 bg-gold-pale text-forest-ink",
            )}
          >
            {soldOut ? "Sold out" : `${product.stock} in stock`}
          </span>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-muted-strong">{product.description}</p>

        {product.sizes.length > 0 ? (
          <div className="mt-6">
            <div className="mb-2 text-[10px] uppercase tracking-[0.16em] text-muted-strong">
              Size / Option
            </div>
            <div className="flex flex-wrap gap-2">
              {product.sizes.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setSize(option)}
                  aria-pressed={size === option}
                  className={cn(
                    "rounded-full border px-4 py-2 text-xs transition duration-200",
                    size === option
                      ? "border-transparent bg-gradient-to-br from-[#f8c99c] to-[#d17c33] font-medium text-[#361608] shadow-[0_10px_22px_-14px_rgba(236,156,89,0.9)]"
                      : "border-edge bg-surface/70 text-ink hover:border-gold hover:text-gold",
                  )}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {product.customizable ? (
          <div className="mt-6">
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="opt-note" className="!mb-0">
                Personalization (name / word)
              </label>
              <span className="text-[10px] tabular-nums text-muted">{note.length}/14</span>
            </div>
            <input
              id="opt-note"
              type="text"
              maxLength={14}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. AMARA"
              className="!rounded-lg"
            />
          </div>
        ) : null}

        <div className="mt-6">
          <div className="mb-2 text-[10px] uppercase tracking-[0.16em] text-muted-strong">
            Quantity
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="qty-btn"
              onClick={() => setQty((value) => Math.max(1, value - 1))}
              aria-label="Decrease quantity"
            >
              <Minus size={13} />
            </button>
            <span className="w-7 text-center tabular-nums">{qty}</span>
            <button
              type="button"
              className="qty-btn"
              onClick={() => setQty((value) => Math.min(product.stock || 99, value + 1))}
              aria-label="Increase quantity"
            >
              <Plus size={13} />
            </button>
          </div>
        </div>

        <div className="mt-7 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => addToBag(false)}
            disabled={soldOut}
            className="btn btn-gold flex-1"
          >
            <ShoppingBag size={15} /> Add to Bag
          </button>
          <button
            type="button"
            onClick={() => addToBag(true)}
            disabled={soldOut}
            className="btn btn-forest flex-1"
          >
            Buy Now
          </button>
          <button
            type="button"
            onClick={() => toggle(product.id)}
            aria-label={inWish ? "Remove from wishlist" : "Add to wishlist"}
            aria-pressed={inWish}
            className={cn(
              "grid h-11 w-11 shrink-0 place-items-center rounded-full border transition",
              inWish
                ? "border-gold bg-gold-pale text-gold"
                : "border-edge text-muted-strong hover:border-gold hover:text-gold",
            )}
          >
            <Heart size={17} fill={inWish ? "currentColor" : "none"} />
          </button>
        </div>

        <p className="mt-4 flex items-center gap-2 text-xs text-muted-strong">
          <Truck size={14} className="text-gold" />
          Ships in 2–4 business days · Pickup available in Lagos
        </p>

        <Accordion
          className="mt-7"
          defaultOpen={0}
          items={[
            {
              title: "Details & Materials",
              content: product.description,
            },
            {
              title: "Materials & Care",
              content:
                "Genuine gemstones, pearls and quality findings. Avoid water, perfume and harsh chemicals, and store your piece in its pouch when not worn to keep it looking new.",
            },
            {
              title: "Shipping & Returns",
              content: (
                <span>
                  Nationwide delivery across Nigeria. Lagos delivery usually arrives in 1–3 days
                  after dispatch. Unused, non-personalised items can be returned within 7 days.
                  Read our{" "}
                  <Link href="/policies/shipping" className="text-gold underline underline-offset-2">
                    shipping policy
                  </Link>
                  .
                </span>
              ),
            },
            {
              title: "Personalisation",
              content:
                "Custom name pieces are made to order and confirmed before production. Personalised pieces are final sale.",
            },
          ]}
        />
      </div>
    </div>
  );
}
