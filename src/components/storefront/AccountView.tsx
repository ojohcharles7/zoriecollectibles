"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ShoppingBag, UserRound } from "lucide-react";
import { toast } from "sonner";
import { getBrowserClient } from "@/lib/supabase/client";
import { useOrderUpdates } from "@/lib/use-order-updates";
import type { Order } from "@/lib/types";
import { formatDate, naira } from "@/lib/format";
import { UsdPrice } from "@/components/providers/CurrencyProvider";
import { formatPhone } from "@/lib/customer-auth";
import { Container } from "@/components/ui/Container";
import { Skeleton } from "@/components/ui/Skeleton";

export function AccountView({
  user,
}: {
  user: { id: string; name: string; phone: string };
}) {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const supabase = getBrowserClient();
    if (!supabase) {
      setLoading(false);
      return;
    }
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    if (!error && data) setOrders(data as Order[]);
    setLoading(false);
  }, [user.id]);

  useEffect(() => {
    void load();
  }, [load]);

  // Admin status changes (e.g. payment confirmed) appear without a refresh.
  useOrderUpdates(load, { filter: `user_id=eq.${user.id}` });

  async function signOut() {
    const supabase = getBrowserClient();
    if (supabase) await supabase.auth.signOut({ scope: "local" });
    toast.success("Signed out");
    router.push("/");
    router.refresh();
  }

  return (
    <Container className="max-w-3xl py-12 sm:py-16">
      <div className="glass mb-8 flex flex-wrap items-center justify-between gap-4 rounded-[26px] p-5 sm:p-6">
        <div className="flex items-center gap-4">
          <span className="icon-tile">
            <UserRound size={20} />
          </span>
          <div>
            <h1 className="serif text-2xl leading-tight">
              Hello, {user.name.split(" ")[0] || "there"}
            </h1>
            <p className="mt-0.5 text-xs text-muted">
              {formatPhone(user.phone) || "No phone added"}
            </p>
          </div>
        </div>
        <button type="button" onClick={signOut} className="btn btn-outline btn-sm">
          Sign Out
        </button>
      </div>

      <div className="mb-4 flex items-center justify-between">
        <div className="eyebrow">My Orders ({orders.length})</div>
        <Link href="/shop" className="text-xs text-gold underline underline-offset-2">
          Shop again
        </Link>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-28 w-full !rounded-2xl" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="flex flex-col items-center rounded-[26px] border border-dashed border-edge bg-surface/35 px-6 py-16 text-center">
          <span className="icon-tile mb-4 !h-14 !w-14 !rounded-2xl">
            <ShoppingBag size={22} />
          </span>
          <p className="serif text-xl text-forest-ink">No orders yet</p>
          <p className="mt-1.5 max-w-xs text-sm text-muted-strong">
            Your first piece is waiting. Explore the collection to begin.
          </p>
          <Link href="/shop" className="btn btn-gold btn-sm mt-5">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <Link
              key={order.id}
              href={`/account/orders/${order.id}`}
              className="group block rounded-[22px] border border-edge bg-surface/55 p-5 transition duration-300 hover:-translate-y-0.5 hover:border-gold/60 hover:shadow-[0_22px_50px_-30px_rgba(236,156,89,0.55)]"
            >
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-semibold text-forest-ink">{order.id}</span>
                <span className="rounded-full border border-gold/30 bg-gold-pale px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-forest-ink">
                  {order.status}
                </span>
              </div>
              <div className="mb-2 text-xs text-muted">Placed {formatDate(order.date)}</div>
              <div className="space-y-0.5 text-sm text-ink">
                {(order.items || []).slice(0, 2).map((item, index) => (
                  <div key={index}>
                    {item.qty} × {item.name}
                    {item.size ? <span className="text-muted"> ({item.size})</span> : null}
                  </div>
                ))}
                {(order.items || []).length > 2 ? (
                  <div className="mt-1 text-xs text-muted">
                    +{order.items.length - 2} more item(s)
                  </div>
                ) : null}
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-edge-soft pt-3">
                <span className="text-xs text-muted">OPay / Bank transfer</span>
                <span className="flex items-center gap-2">
                  <span className="text-right">
                    <span className="serif block text-lg text-forest-ink">{naira(order.total)}</span>
                    <UsdPrice ngn={order.total} className="block text-[11px] text-muted" />
                  </span>
                  <ArrowRight size={14} className="text-muted transition group-hover:translate-x-0.5 group-hover:text-gold" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </Container>
  );
}
