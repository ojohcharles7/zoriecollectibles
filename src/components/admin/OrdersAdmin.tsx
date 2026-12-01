"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { Order } from "@/lib/types";
import { ORDER_STATUSES } from "@/lib/constants";
import { formatDate, naira } from "@/lib/format";

export function OrdersAdmin({ orders }: { orders: Order[] }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);

  async function changeStatus(id: string, status: string) {
    setBusyId(id);
    try {
      const response = await fetch("/api/admin/orders/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error || "Could not update order.");
      toast.success("Order updated");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update order.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <h2 className="serif text-2xl mb-6">Orders</h2>
      <div className="overflow-x-auto">
        <table className="admin-table w-full min-w-[760px] responsive">
          <thead>
            <tr>
              <th>Order</th>
              <th>Customer</th>
              <th>Delivery Method</th>
              <th>Total</th>
              <th>Status</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id}>
                <td>{order.id}</td>
                <td data-label="Customer">
                  {order.customer?.name || "—"}
                  <br />
                  <span className="text-xs text-muted-strong">{order.customer?.email || ""}</span>
                </td>
                <td data-label="Delivery Method">
                  <div>{order.customer?.method || "—"}</div>
                  <span className="text-xs text-muted-strong">
                    {Number(order.delivery) > 0 ? naira(order.delivery) : "Free"}
                  </span>
                </td>
                <td data-label="Total">{naira(order.total)}</td>
                <td data-label="Status">
                  <select
                    value={order.status}
                    disabled={busyId === order.id}
                    onChange={(event) => changeStatus(order.id, event.target.value)}
                    className="!w-auto !py-1 text-xs rounded-md"
                  >
                    {ORDER_STATUSES.map((status) => (
                      <option key={status} value={status}>{status}</option>
                    ))}
                  </select>
                </td>
                <td data-label="Date">{formatDate(order.date)}</td>
                <td data-label="Actions">
                  <Link href={`/invoice/${order.id}`} className="text-forest-ink underline text-xs">
                    Invoice
                  </Link>
                </td>
              </tr>
            ))}
            {orders.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center text-muted-strong py-8">No orders yet.</td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </>
  );
}
