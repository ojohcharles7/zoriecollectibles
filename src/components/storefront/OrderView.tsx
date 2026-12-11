"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";
import { getBrowserClient } from "@/lib/supabase/client";
import { useOrderUpdates } from "@/lib/use-order-updates";
import type { Order } from "@/lib/types";
import { formatDate, naira } from "@/lib/format";
import { UsdPrice } from "@/components/providers/CurrencyProvider";
import { OPAY, STORE } from "@/lib/config";
import { phonePrefill } from "@/lib/customer-auth";
import { Container } from "@/components/ui/Container";

const STEPS = [
  "Awaiting Payment",
  "Verifying Your Payment",
  "Payment Received",
  "Being Handcrafted",
  "On Its Way",
  "Delivered",
];

export function OrderView({
  orderId,
  isNew,
  whatsapp,
  address,
}: {
  orderId: string;
  isNew?: boolean;
  whatsapp?: string;
  address?: string;
}) {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const previousStatus = useRef<string | null>(null);

  async function copyAccountNumber() {
    try {
      await navigator.clipboard.writeText(OPAY.accountNumber);
      setCopied(true);
      toast.success("Account number copied");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy account number.");
    }
  }

  const load = useCallback(async () => {
    const supabase = getBrowserClient();
    if (!supabase) {
      setLoading(false);
      return;
    }
    const { data } = await supabase
      .from("orders")
      .select("*")
      .eq("id", orderId)
      .maybeSingle();
    setOrder((data as Order) || null);
    setLoading(false);
  }, [orderId]);

  useEffect(() => {
    void load();
  }, [load]);

  // Admin status changes (e.g. payment confirmed) appear without a refresh.
  useOrderUpdates(load, { filter: `id=eq.${orderId}` });

  useEffect(() => {
    if (!order) return;
    const previous = previousStatus.current;
    previousStatus.current = order.status;
    if (!previous || previous === order.status) return;
    // The confirmation shown after "I have made payment" already covers this.
    if (previous === "Awaiting Payment" && order.status === "Verifying Your Payment") return;
    const message = `Order status: ${order.status}`;
    if (/cancel/i.test(order.status)) toast.error(message);
    else toast.success(message);
  }, [order]);

  async function markPaid() {
    setBusy(true);
    try {
      const response = await fetch(`/api/orders/${orderId}/proof`, { method: "POST" });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error || "Could not update order.");
      toast.success("Payment proof received — we'll confirm your order shortly.");
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update order.");
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return <div className="py-28 text-center text-sm text-muted">Loading your order…</div>;
  }

  if (!order) {
    return (
      <Container className="max-w-md py-16 text-center">
        <h1 className="serif mb-3 text-3xl">Order not found</h1>
        <p className="mb-6 text-sm text-muted">We couldn&apos;t find that order in your account.</p>
        <Link href="/account" className="btn btn-gold">Back to My Account</Link>
      </Container>
    );
  }

  const customer = order.customer || ({} as Order["customer"]);
  const customerPhone = phonePrefill(customer.phone);
  const isAwaiting = /awaiting/i.test(order.status);

  return (
    <Container className="max-w-3xl py-12 sm:py-16">
      {isNew ? (
        <div className="mb-6 rounded-[20px] border border-gold/40 bg-gold-pale/70 p-4 text-sm text-forest-ink">
          <b>Order confirmed.</b> Thank you, {customer.name?.split(" ")[0] || "friend"}! A
          confirmation email is on its way to {customer.email}.
        </div>
      ) : null}

      <Link href="/account" className="mb-6 inline-block text-xs text-gold underline underline-offset-2">
        ← Back to My Account
      </Link>

      <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
        <h1 className="serif text-3xl">Order {order.id}</h1>
        <span className="rounded-full border border-gold/30 bg-gold-pale px-3 py-1 text-xs font-medium text-forest-ink">{order.status}</span>
      </div>
      <div className="mb-8 text-xs text-muted">
        Placed {formatDate(order.date)} · OPay (Transfer)
        {order.payref ? ` · ${order.payref}` : ""}
      </div>

      <div className="glass mb-6 rounded-[26px] p-5">
        <div className="eyebrow mb-4">Delivery Status</div>
        {/cancel/i.test(order.status) ? (
          <div className="text-sm font-medium text-red-600">This order was cancelled.</div>
        ) : (
          <div className="flex items-start">
            {STEPS.map((step, index) => {
              const current = STEPS.indexOf(order.status);
              const done = index <= current;
              const active = index === current;
              return (
                <div key={step} className="flex min-w-0 flex-1 items-start">
                  {index > 0 ? (
                    <div className={`mt-1.5 h-0.5 min-w-2 flex-1 ${done ? "bg-gradient-to-r from-[#f8c99c] to-[#d17c33]" : "bg-edge-soft"}`} />
                  ) : null}
                  <div className="flex flex-col items-center px-1">
                    <div className={`h-3.5 w-3.5 rounded-full border-2 ${done ? "border-gold bg-gradient-to-br from-[#f8c99c] to-[#d17c33]" : "border-edge-soft bg-page"}`} />
                    <span className={`mt-1.5 text-center text-[10px] leading-tight ${active ? "font-semibold text-forest-ink" : done ? "text-forest-ink" : "text-muted"}`}>
                      {step}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {isAwaiting ? (
        <div className="mb-6 rounded-[26px] border border-[#1dcf9f]/35 bg-[#1dcf9f]/[0.07] p-5">
          <div className="mb-1 font-semibold text-forest-ink">Complete your OPay transfer</div>
          <p className="mb-4 text-sm text-muted-strong">
            Transfer <b>{naira(order.total)}</b> <UsdPrice ngn={order.total} /> to the OPay account below, then send your proof of payment:
          </p>

          <div className="relative mb-4 flex aspect-[1.586/1] w-full max-w-[360px] flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br from-[#1dcf9f] via-[#06a66c] to-[#046c47] p-4 text-white shadow-[0_18px_40px_-20px_rgba(6,166,108,0.85)] sm:p-5">
            <div
              className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-white/15"
              aria-hidden
            />
            <div
              className="pointer-events-none absolute -bottom-12 right-6 h-24 w-24 rounded-full bg-white/10"
              aria-hidden
            />

            <div className="relative flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <span className="grid h-5 w-5 place-items-center rounded-full bg-white text-[#06a66c] shadow-sm">
                  <span className="h-2.5 w-2.5 rounded-full border-[2px] border-[#06a66c]" />
                </span>
                <span className="text-xs font-bold tracking-tight sm:text-sm">OPay</span>
              </div>
              <span className="rounded-full bg-white/20 px-2 py-0.5 text-[8px] font-semibold uppercase tracking-[0.14em] text-white/95 backdrop-blur-sm">
                Bank Transfer
              </span>
            </div>

            <div className="relative">
              <div className="text-[8px] uppercase tracking-[0.16em] text-white/75">
                Account Number
              </div>
              <div className="mt-0.5 flex items-center justify-between gap-2">
                <span className="font-mono text-base font-bold tracking-[0.1em] tabular-nums sm:text-lg">
                  {OPAY.accountNumber}
                </span>
                <button
                  type="button"
                  onClick={copyAccountNumber}
                  className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-medium text-white transition hover:bg-white/30"
                >
                  {copied ? <Check size={11} /> : <Copy size={11} />}
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>
            </div>

            <div className="relative grid grid-cols-[1.4fr_0.7fr_1fr] gap-2 border-t border-white/20 pt-2.5 text-[10px] sm:text-[11px]">
              <div className="min-w-0">
                <div className="text-[8px] uppercase tracking-[0.12em] text-white/75">
                  Account Name
                </div>
                <div className="mt-0.5 truncate font-semibold text-white">{OPAY.accountName}</div>
              </div>
              <div>
                <div className="text-[8px] uppercase tracking-[0.12em] text-white/75">Bank</div>
                <div className="mt-0.5 font-semibold text-white">OPay</div>
              </div>
              <div className="text-right">
                <div className="text-[8px] uppercase tracking-[0.12em] text-white/75">Amount</div>
                <div className="mt-0.5 font-semibold text-white tabular-nums">{naira(order.total)}</div>
                <UsdPrice ngn={order.total} className="block text-[9px] font-normal text-white/80 tabular-nums" />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <a
              href={`https://wa.me/${whatsapp || STORE.whatsapp}?text=${encodeURIComponent(`Hi Zorie Collectibles! I just paid ${naira(order.total)} for order ${order.id} via OPay transfer.`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-gold btn-sm"
            >
              Send proof on WhatsApp
            </a>
            <button type="button" onClick={markPaid} disabled={busy} className="btn btn-forest btn-sm">
              {busy ? "Sending…" : "I have made payment"}
            </button>
          </div>
        </div>
      ) : null}

      <div id="invoice-print" className="glass rounded-[26px] p-5">
        <div className="text-center mb-5">
          <div className="serif text-2xl">
            Zorie <span className="italic text-gold">Collectibles</span>
          </div>
          <div className="text-xs text-muted mt-1">{STORE.email} · {address || "Lagos, Nigeria"}</div>
        </div>
        <table className="w-full text-sm mb-4">
          <thead>
            <tr className="text-left text-xs text-muted-strong">
              <th className="pb-2">Item</th>
              <th className="pb-2">Qty</th>
              <th className="pb-2 text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item, index) => (
              <tr key={index} className="border-t border-edge-soft">
                <td className="py-2">
                  {item.name}
                  {item.size ? <span className="text-muted-strong text-xs"> ({item.size})</span> : null}
                  {item.note ? <span className="text-muted-strong text-xs italic"> &quot;{item.note}&quot;</span> : null}
                </td>
                <td className="py-2">{item.qty}</td>
                <td className="py-2 text-right">
                  {naira(item.lineTotal)}
                  <UsdPrice ngn={item.lineTotal} className="block text-[11px] text-muted-strong" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="space-y-1 text-sm">
          <div className="flex justify-between"><span>Subtotal</span><span>{naira(order.subtotal)} <UsdPrice ngn={order.subtotal} className="text-[11px] text-muted-strong" /></span></div>
          <div className="flex justify-between"><span>Discount</span><span>{order.discount ? <>-{naira(order.discount)} <UsdPrice ngn={order.discount} className="text-[11px] text-muted-strong" /></> : "—"}</span></div>
          <div className="flex justify-between"><span>Delivery</span><span>{Number(order.delivery) === 0 ? "Free" : <>{naira(order.delivery)} <UsdPrice ngn={order.delivery} className="text-[11px] text-muted-strong" /></>}</span></div>
          <div className="flex justify-between font-medium text-base border-t border-edge-soft pt-2"><span>Total</span><span>{naira(order.total)} <UsdPrice ngn={order.total} className="text-[11px] font-normal text-muted-strong" /></span></div>
        </div>
        <div className="mt-5 pt-4 border-t border-edge-soft text-sm text-muted-strong">
          <div>Deliver to: {customer.name}{customerPhone ? ` · ${customerPhone}` : ""}</div>
          <div>{customer.address}{customer.city ? `, ${customer.city}` : ""}</div>
          <div>{customer.method}</div>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 mt-6 no-print">
        <button type="button" onClick={() => window.print()} className="btn btn-forest btn-sm">
          Print / Save Invoice
        </button>
        <Link href="/shop" className="btn btn-gold btn-sm">Continue Shopping</Link>
      </div>
    </Container>
  );
}
