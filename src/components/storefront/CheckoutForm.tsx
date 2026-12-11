"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Lock, ShoppingBag, Truck } from "lucide-react";
import { toast } from "sonner";
import { useCart, cartSubtotal } from "@/lib/cart-store";
import { useHydrated } from "@/lib/use-hydrated";
import { deliveryFee, isHomeDelivery } from "@/lib/delivery";
import { OPAY } from "@/lib/config";
import { naira, usd } from "@/lib/format";
import { UsdPrice, useUsdRate } from "@/components/providers/CurrencyProvider";
import { fallbackImage } from "@/lib/image-fallback";
import type { Discount, StoreDeliverySettings } from "@/lib/types";
import { Container } from "@/components/ui/Container";

type Props = {
  user: { id: string; name: string; email: string; phone: string };
  profile: { address: string; city: string; delivery_method: string } | null;
  deliverySettings: StoreDeliverySettings;
};

function Amount({ ngn, prefix = "" }: { ngn: number; prefix?: string }) {
  return (
    <span className="tabular-nums">
      {prefix}
      {naira(ngn)}
      <UsdPrice ngn={ngn} className="ml-1.5 text-[11px] font-normal text-muted" />
    </span>
  );
}

export function CheckoutForm({ user, profile, deliverySettings }: Props) {
  const router = useRouter();
  const hydrated = useHydrated();
  const usdRate = useUsdRate();
  const items = useCart((s) => s.items);
  const clear = useCart((s) => s.clear);
  const enabledMethods = deliverySettings.deliveryMethods.filter((option) => option.enabled);

  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone);
  const [email, setEmail] = useState(user.email);
  const [address, setAddress] = useState(profile?.address || "");
  const [city, setCity] = useState(profile?.city || "");
  const [method, setMethod] = useState(() => {
    const saved = profile?.delivery_method;
    if (saved && enabledMethods.some((option) => option.label === saved)) return saved;
    return enabledMethods[0]?.label || "";
  });
  const [discount, setDiscount] = useState<Discount | null>(null);
  const [discountInput, setDiscountInput] = useState("");
  const [discountMessage, setDiscountMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const subtotal = cartSubtotal(items);
  const discountAmount = discount ? Math.round((subtotal * discount.pct) / 100) : 0;
  const delivery = deliveryFee(subtotal, method, deliverySettings);
  const homeDeliveryFree =
    !deliverySettings.deliveryEnabled || subtotal >= deliverySettings.freeDeliveryThreshold;
  const total = subtotal - discountAmount + delivery;

  if (!hydrated) {
    return (
      <Container className="max-w-3xl py-16">
        <div className="h-8 w-44 animate-pulse rounded-lg bg-surface-soft" />
        <div className="mt-6 h-64 animate-pulse rounded-2xl bg-surface-soft" />
      </Container>
    );
  }

  if (items.length === 0) {
    return (
      <Container className="max-w-md py-20 text-center">
        <span className="icon-tile mx-auto mb-6 !h-16 !w-16 !rounded-2xl">
          <ShoppingBag size={26} />
        </span>
        <h1 className="serif text-3xl">Your bag is empty</h1>
        <p className="mt-2 text-sm text-muted">Add a piece to your bag before checking out.</p>
        <Link href="/shop" className="btn btn-gold mt-6">
          Continue Shopping
        </Link>
      </Container>
    );
  }

  async function applyDiscount() {
    const code = discountInput.trim().toUpperCase();
    if (!code) {
      setDiscount(null);
      setDiscountMessage("");
      return;
    }
    try {
      const response = await fetch("/api/discounts", { cache: "no-store" });
      const data = await response.json();
      const match = (data.discounts as Discount[] | undefined)?.find(
        (item) => item.code.toUpperCase() === code && item.active,
      );
      if (match) {
        setDiscount(match);
        setDiscountMessage(`Code applied — ${match.pct}% off`);
      } else {
        setDiscount(null);
        setDiscountMessage("Invalid or inactive code");
      }
    } catch {
      setDiscount(null);
      setDiscountMessage("Could not check that code");
    }
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: { name, phone, email, address, city, method },
          items: items.map((item) => ({
            id: item.id,
            qty: item.qty,
            size: item.size,
            note: item.note,
          })),
          discountCode: discount?.code,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error || "Could not place your order.");
      clear();
      toast.success("Order placed");
      router.push(`/account/orders/${data.order.id}?new=1`);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not place your order.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Container className="py-10 sm:py-14">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="eyebrow mb-2">Secure Checkout</div>
          <h1 className="serif text-3xl sm:text-4xl">Checkout</h1>
        </div>
        <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.12em] text-muted-strong">
          <span className="flex items-center gap-1 text-gold">
            <Check size={12} /> Bag
          </span>
          <span className="text-edge">—</span>
          <span className="flex items-center gap-1 text-gold">
            <Check size={12} /> Details
          </span>
          <span className="text-edge">—</span>
          <span>Payment</span>
        </div>
      </div>

      <div className="grid gap-8 md:grid-cols-[1.3fr_1fr] md:gap-10">
        <form onSubmit={submit} className="glass rounded-[28px] p-5 sm:p-7">
          <div className="mb-6 rounded-[20px] border border-edge-soft bg-surface/45 p-4 sm:p-5">
            <div className="eyebrow mb-4">Delivery Information</div>
            <div className="mb-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="co-name">Full Name</label>
                <input id="co-name" value={name} onChange={(e) => setName(e.target.value)} required autoComplete="name" />
              </div>
              <div>
                <label htmlFor="co-phone">Phone Number</label>
                <input id="co-phone" value={phone} onChange={(e) => setPhone(e.target.value)} required autoComplete="tel" inputMode="tel" />
              </div>
            </div>
            <div className="mb-4">
              <label htmlFor="co-email">
                Email <span className="text-muted">(Optional)</span>
              </label>
              <input id="co-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" autoCapitalize="none" spellCheck={false} />
            </div>
            <div className="mb-4">
              <label htmlFor="co-address">Delivery Address</label>
              <textarea id="co-address" rows={2} value={address} onChange={(e) => setAddress(e.target.value)} required autoComplete="street-address" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="co-city">City</label>
                <input id="co-city" value={city} onChange={(e) => setCity(e.target.value)} required autoComplete="address-level2" />
              </div>
              <div>
                <label htmlFor="co-method">Delivery Method</label>
                <select id="co-method" value={method} onChange={(e) => setMethod(e.target.value)}>
                  {enabledMethods.length ? (
                    enabledMethods.map((option) => {
                      const feeUsd = usd(option.fee, usdRate);
                      const free =
                        option.fee <= 0 ||
                        !deliverySettings.deliveryEnabled ||
                        (isHomeDelivery(option.label) && homeDeliveryFree);
                      return (
                        <option key={option.label} value={option.label}>
                          {option.label} —{" "}
                          {free ? "Free" : `${naira(option.fee)}${feeUsd ? ` (≈ ${feeUsd})` : ""}`}
                        </option>
                      );
                    })
                  ) : (
                    <option value="">No delivery methods available</option>
                  )}
                </select>
              </div>
            </div>
          </div>

          <div className="eyebrow mb-3">Payment Method</div>
          <div className="mb-6 rounded-[20px] border border-gold-light/50 bg-gold-pale/45 p-4 text-sm text-forest-ink">
            <div className="flex items-center gap-2 font-medium">
              <Lock size={14} className="text-gold" /> Bank transfer via OPay
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-forest-ink/75">
              You&apos;ll see the account details after placing your order. Send your proof of
              payment to confirm. Amounts are charged in Naira (₦); the US-dollar figure is an
              approximate guide.
            </p>
          </div>

          <div className="mb-6">
            <label htmlFor="co-discount">Discount Code</label>
            <div className="flex gap-2">
              <input
                id="co-discount"
                value={discountInput}
                onChange={(e) => setDiscountInput(e.target.value)}
                placeholder="Enter code"
                autoComplete="off"
              />
              <button type="button" onClick={applyDiscount} className="btn btn-forest btn-xs shrink-0">
                Apply
              </button>
            </div>
            {discountMessage ? (
              <div className={`mt-1.5 text-xs ${discount ? "text-forest-ink" : "text-red-500"}`}>
                {discountMessage}
              </div>
            ) : null}
          </div>

          <button className="btn btn-gold w-full" disabled={busy}>
            {busy ? "Placing order…" : `Place Order — ${naira(total)}`}
          </button>
          <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-muted">
            <Lock size={11} /> Your details are kept private and secure.
          </p>
        </form>

        <aside className="md:sticky md:top-28 md:self-start">
          <div className="glass rounded-[28px] p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <div className="eyebrow">Order Summary</div>
              <span className="text-xs text-muted">{items.length} items</span>
            </div>
            <div className="mb-5 max-h-64 space-y-3 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item.key} className="flex gap-3 text-sm">
                  <Image
                    src={item.img}
                    alt={item.name}
                    width={48}
                    height={56}
                    className="h-14 w-12 rounded-lg border border-edge-soft object-cover"
                    onError={(event) => fallbackImage(event.currentTarget, item.id)}
                  />
                  <div className="flex-1">
                    <div className="leading-snug">{item.name}</div>
                    <div className="text-xs text-muted-strong">
                      {item.size || ""} · Qty {item.qty}
                    </div>
                  </div>
                  <div className="text-right">
                    <Amount ngn={item.price * item.qty} />
                  </div>
                </div>
              ))}
            </div>
            <div className="hr-gold mb-4" />
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span>Subtotal</span><Amount ngn={subtotal} /></div>
              <div className="flex justify-between"><span>Discount</span>{discountAmount ? <Amount ngn={discountAmount} prefix="-" /> : <span className="tabular-nums">—</span>}</div>
              <div className="flex justify-between">
                <span className="flex items-center gap-1.5">
                  Delivery <Truck size={12} className="text-gold" />
                </span>
                {delivery === 0 ? <span className="tabular-nums">Free</span> : <Amount ngn={delivery} />}
              </div>
              <div className="flex justify-between border-t border-edge-soft pt-2 text-base font-medium">
                <span>Total</span>
                <Amount ngn={total} />
              </div>
            </div>
            {OPAY.enabled ? (
              <p className="mt-5 rounded-2xl bg-surface-soft/70 px-3 py-2.5 text-[11px] leading-relaxed text-muted-strong">
                You will transfer {naira(total)} <UsdPrice ngn={total} /> to {OPAY.accountName} ({OPAY.accountNumber}) after
                placing the order.
              </p>
            ) : null}
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center text-[9px] uppercase tracking-[0.1em] text-muted-strong">
            <span className="glass-soft rounded-2xl py-2.5">Handmade</span>
            <span className="glass-soft rounded-2xl py-2.5">Tracked</span>
            <span className="glass-soft rounded-2xl py-2.5">Gift-ready</span>
          </div>
        </aside>
      </div>
    </Container>
  );
}
