"use client";

import { useMemo, useState } from "react";
import type { Order, Product } from "@/lib/types";
import { formatDate, naira } from "@/lib/format";
import { phonePrefill } from "@/lib/customer-auth";

function downloadCSV(filename: string, rows: (string | number)[][]) {
  const csv = rows
    .map((row) => row.map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`).join(","))
    .join("\r\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(link.href);
}

const RANGES = [
  ["7", "Last 7 days"],
  ["30", "Last 30 days"],
  ["90", "Last 90 days"],
  ["all", "All time"],
] as const;

export function ReportsAdmin({ orders, products }: { orders: Order[]; products: Product[] }) {
  const [range, setRange] = useState<(typeof RANGES)[number][0]>("30");

  const filtered = useMemo(() => {
    if (range === "all") return orders;
    const from = Date.now() - Number(range) * 86_400_000;
    return orders.filter((order) => new Date(order.date).getTime() >= from);
  }, [orders, range]);

  const revenue = filtered.reduce((sum, order) => sum + Number(order.total || 0), 0);
  const itemsSold = filtered.reduce(
    (sum, order) => sum + (order.items || []).reduce((inner, item) => inner + Number(item.qty || 0), 0),
    0,
  );
  const avg = filtered.length ? Math.round(revenue / filtered.length) : 0;

  const paymentSplit = new Map<string, number>();
  filtered.forEach((order) => {
    const method = order.paymethod || "Other";
    paymentSplit.set(method, (paymentSplit.get(method) || 0) + Number(order.total || 0));
  });

  const categorySplit = new Map<string, { qty: number; rev: number }>();
  filtered.forEach((order) =>
    (order.items || []).forEach((item) => {
      const product = products.find((entry) => entry.name === item.name);
      const category = product?.cat || "Other";
      const current = categorySplit.get(category) || { qty: 0, rev: 0 };
      current.qty += Number(item.qty || 0);
      current.rev += Number(item.lineTotal || 0);
      categorySplit.set(category, current);
    }),
  );

  function exportOrders() {
    const rows: (string | number)[][] = [
      ["Order ID", "Date", "Customer", "Phone", "Email", "City", "Method", "Payment", "Items", "Subtotal", "Discount", "Delivery", "Total", "Status"],
    ];
    filtered.forEach((order) => {
      rows.push([
        order.id,
        formatDate(order.date),
        order.customer?.name || "",
        phonePrefill(order.customer?.phone),
        order.customer?.email || "",
        order.customer?.city || "",
        order.customer?.method || "",
        order.paymethod || "",
        (order.items || []).map((item) => `${item.qty} x ${item.name}`).join("; "),
        order.subtotal,
        order.discount,
        order.delivery,
        order.total,
        order.status,
      ]);
    });
    downloadCSV("zorie-orders.csv", rows);
  }

  function exportSummary() {
    const rows: (string | number)[][] = [
      ["Metric", "Value"],
      ["Revenue (NGN)", revenue],
      ["Orders", filtered.length],
      ["Items Sold", itemsSold],
      [],
      ["Payment Method", "Revenue"],
    ];
    paymentSplit.forEach((value, key) => rows.push([key, value]));
    rows.push([], ["Category", "Qty", "Revenue"]);
    categorySplit.forEach((value, key) => rows.push([key, value.qty, value.rev]));
    downloadCSV("zorie-summary.csv", rows);
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h2 className="serif text-2xl">Reports</h2>
        <div className="flex items-center gap-2 flex-wrap">
          {RANGES.map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setRange(value)}
              className={`btn btn-forest btn-xs ${range === value ? "" : "opacity-70"}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
        {[
          ["Revenue", naira(revenue)],
          ["Orders", filtered.length],
          ["Items Sold", itemsSold],
          ["Avg Order", naira(avg)],
        ].map(([label, value]) => (
          <div key={label} className="stat-card p-4 sm:p-5">
            <div className="text-xs tracking-wideish uppercase text-muted-strong mb-2">{label}</div>
            <div className="serif text-xl sm:text-2xl">{value}</div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-3 mb-8">
        <button type="button" onClick={exportOrders} className="btn btn-forest btn-sm">Export Orders CSV</button>
        <button type="button" onClick={exportSummary} className="btn btn-forest btn-sm">Export Summary CSV</button>
      </div>

      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <div className="stat-card p-6">
          <div className="text-sm text-muted mb-4">Payment Methods</div>
          {paymentSplit.size ? (
            Array.from(paymentSplit.entries()).map(([method, value]) => (
              <div key={method} className="flex items-center justify-between py-1 text-sm">
                <span>{method}</span>
                <span className="font-medium">{naira(value)}</span>
              </div>
            ))
          ) : (
            <div className="text-sm text-muted-strong">No data.</div>
          )}
        </div>
        <div className="stat-card p-6">
          <div className="text-sm text-muted mb-4">Sales by Category</div>
          {categorySplit.size ? (
            Array.from(categorySplit.entries()).map(([category, value]) => (
              <div key={category} className="flex items-center justify-between py-1 text-sm">
                <span className="truncate pr-2">{category}</span>
                <span className="font-medium whitespace-nowrap">
                  {naira(value.rev)} <span className="text-muted-strong">({value.qty})</span>
                </span>
              </div>
            ))
          ) : (
            <div className="text-sm text-muted-strong">No data.</div>
          )}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="admin-table w-full min-w-[720px] responsive">
          <thead>
            <tr>
              <th>Date</th>
              <th>Order</th>
              <th>Customer</th>
              <th>Method</th>
              <th>Payment</th>
              <th>Total</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((order) => (
              <tr key={order.id}>
                <td>{formatDate(order.date)}</td>
                <td data-label="Order">{order.id}</td>
                <td data-label="Customer">{order.customer?.name || "—"}</td>
                <td data-label="Method">
                  <div>{order.customer?.method || "—"}</div>
                  <span className="text-xs text-muted-strong">
                    {Number(order.delivery) > 0 ? naira(order.delivery) : "Free"}
                  </span>
                </td>
                <td data-label="Payment">{order.paymethod || "—"}</td>
                <td data-label="Total">{naira(order.total)}</td>
                <td data-label="Status">{order.status}</td>
              </tr>
            ))}
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center text-muted-strong py-8">No orders in this period.</td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </>
  );
}
