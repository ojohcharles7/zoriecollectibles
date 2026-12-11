"use client";

import { useState, type FormEvent } from "react";
import { PackageSearch } from "lucide-react";
import type { Order } from "@/lib/types";
import { formatDate, naira } from "@/lib/format";
import { UsdPrice } from "@/components/providers/CurrencyProvider";
import { Field } from "@/components/ui/Field";

export function TrackOrderForm() {
  const [orderId, setOrderId] = useState("");
  const [email, setEmail] = useState("");
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setOrder(null);
    try {
      const response = await fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: orderId.trim(), email: email.trim() }),
      });
      const data = await response.json();
      if (!response.ok || !data?.ok) {
        setError("No order found with that number and email.");
        return;
      }
      setOrder(data.order as Order);
    } catch {
      setError("No order found with that number and email.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <form onSubmit={submit} className="space-y-4">
        <Field label="Order Number" htmlFor="track-id">
          <input
            id="track-id"
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
            placeholder="e.g. ZC-12345678"
            autoComplete="off"
            required
          />
        </Field>
        <Field label="Email" htmlFor="track-email">
          <input
            id="track-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email used at checkout"
            required
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
          />
        </Field>
        <button type="submit" className="btn btn-gold w-full" disabled={busy}>
          {busy ? "Checking…" : "Track Order"}
        </button>
      </form>

      {error ? (
        <div className="mt-4 rounded-2xl border border-red-300/40 bg-red-500/10 px-3 py-2 text-center text-sm text-red-600 dark:text-red-300">
          {error}
        </div>
      ) : null}

      {order ? (
        <div className="mt-6 overflow-hidden rounded-[22px] border border-edge bg-surface/40">
          <div className="flex flex-wrap items-center justify-between gap-2 bg-gold-pale/60 px-5 py-4">
            <div>
              <div className="text-[10px] uppercase tracking-[0.14em] text-muted">Order</div>
              <div className="serif text-lg text-forest-ink">{order.id}</div>
            </div>
            <span className="rounded-full bg-gradient-to-br from-[#4a2410] to-[#361608] px-3 py-1 text-[10px] uppercase tracking-[0.12em] text-cream">
              {order.status}
            </span>
          </div>
          <div className="p-5">
            <div className="mb-3 flex items-center gap-2 text-xs text-muted">
              <PackageSearch size={14} className="text-gold" />
              Placed {formatDate(order.date)}
            </div>
            <div className="space-y-2 border-t border-edge-soft pt-3">
              {order.items.map((item, index) => (
                <div key={index} className="flex items-center justify-between gap-3 text-sm">
                  <span>
                    {item.qty} × {item.name}
                    {item.size ? <span className="text-muted"> ({item.size})</span> : null}
                  </span>
                  <span className="text-right">
                    <span className="tabular-nums text-muted-strong">{naira(item.lineTotal)}</span>
                    <UsdPrice ngn={item.lineTotal} className="block text-[11px] text-muted" />
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-edge-soft pt-3 text-sm font-medium">
              <span>Total</span>
              <span className="text-right">
                <span className="serif block text-lg text-forest-ink">{naira(order.total)}</span>
                <UsdPrice ngn={order.total} className="block text-[11px] text-muted" />
              </span>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
