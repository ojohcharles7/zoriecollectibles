import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { getAdminOrder } from "@/lib/admin-data";
import { getStoreSettings } from "@/lib/settings";
import { formatDate, naira, usd } from "@/lib/format";
import { STORE } from "@/lib/config";
import { phonePrefill } from "@/lib/customer-auth";
import { InvoiceActions } from "@/components/admin/InvoiceActions";

export const metadata: Metadata = { title: "Invoice" };

type Params = Promise<{ id: string }>;

export default async function InvoicePage({ params }: { params: Params }) {
  await requireAdmin();
  const { id } = await params;
  const order = await getAdminOrder(id);
  if (!order) notFound();
  const settings = await getStoreSettings();

  const customer = order.customer || ({} as typeof order.customer);
  const customerPhone = phonePrefill(customer.phone);
  const totalUsd = usd(order.total, settings.usdRate);

  return (
    <div className="max-w-lg mx-auto px-4 sm:px-0 py-10">
      <div className="flex items-center justify-between mb-6 no-print">
        <Link href="/admin/orders" className="text-xs text-gold underline">← Back to orders</Link>
        <span className="text-xs text-muted-strong">{order.status}</span>
      </div>

      <div
        id="admin-invoice-print"
        style={{
          width: "460px",
          maxWidth: "100%",
          margin: "0 auto",
          background: "#fff",
          color: "#26261F",
          fontFamily: "'Jost', sans-serif",
        }}
      >
        <div style={{ textAlign: "center", padding: "30px 26px 18px", borderBottom: "3px double #B8912F" }}>
          <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "29px", letterSpacing: ".04em", color: "#5C4033" }}>
            Zorie <span style={{ fontStyle: "italic", color: "#B8912F" }}>Collectibles</span>
          </div>
          <div style={{ fontSize: "9px", letterSpacing: ".26em", textTransform: "uppercase", color: "#6b6552", marginTop: "4px" }}>
            Jewellery That Tells Your Story
          </div>
          <div style={{ fontSize: "11px", color: "#6b6552", marginTop: "10px" }}>
            {settings.phone} · {STORE.email}
          </div>
        </div>

        <div style={{ padding: "22px 26px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: "16px", marginBottom: "20px", fontSize: "12px" }}>
            <div>
              <div style={{ fontSize: "9px", letterSpacing: ".16em", textTransform: "uppercase", color: "#B8912F", marginBottom: "4px" }}>
                Billed To
              </div>
              <div style={{ fontWeight: 600 }}>{customer.name || ""}</div>
              <div>{customerPhone}</div>
              <div>{customer.email || ""}</div>
              <div>{customer.address || ""}{customer.city ? `, ${customer.city}` : ""}</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: "9px", letterSpacing: ".16em", textTransform: "uppercase", color: "#B8912F", marginBottom: "4px" }}>
                Invoice
              </div>
              <div style={{ fontWeight: 600 }}>{order.id}</div>
              <div>{formatDate(order.date)}</div>
              <div style={{ marginTop: "8px" }}>
                <span style={{ background: "#F1E6C8", color: "#5C4033", padding: "3px 10px", fontSize: "11px" }}>
                  {order.status}
                </span>
              </div>
            </div>
          </div>

          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12px" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid #E4DCC7" }}>
                <th style={{ textAlign: "left", padding: "6px 4px" }}>Item</th>
                <th style={{ textAlign: "center", padding: "6px 4px" }}>Qty</th>
                <th style={{ textAlign: "right", padding: "6px 4px" }}>Amount</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item, index) => (
                <tr key={index} style={{ borderBottom: "1px solid #F1EBDB" }}>
                  <td style={{ padding: "8px 4px" }}>
                    {item.name}
                    {item.size ? <span style={{ color: "#9a8f73", fontSize: "11px" }}> ({item.size})</span> : null}
                    {item.note ? <span style={{ color: "#9a8f73", fontSize: "11px", fontStyle: "italic" }}> “{item.note}”</span> : null}
                  </td>
                  <td style={{ padding: "8px 4px", textAlign: "center" }}>{item.qty}</td>
                  <td style={{ padding: "8px 4px", textAlign: "right" }}>{naira(item.lineTotal)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div style={{ marginTop: "16px", fontSize: "12px" }}>
            <TotalRow label="Subtotal" value={naira(order.subtotal)} />
            <TotalRow label="Discount" value={order.discount ? `-${naira(order.discount)}` : "—"} />
            <TotalRow label="Delivery" value={Number(order.delivery) === 0 ? "Free" : naira(order.delivery)} />
            <TotalRow label="Total" value={totalUsd ? `${naira(order.total)} (≈ ${totalUsd})` : naira(order.total)} strong />
            <TotalRow label="Payment" value={order.paymethod || "OPay"} muted />
          </div>
        </div>

        <div style={{ padding: "16px 26px 24px", textAlign: "center", borderTop: "1px solid #E4DCC7" }}>
          <div style={{ fontFamily: "'Cormorant Garamond', serif", fontStyle: "italic", fontSize: "15px", color: "#5C4033" }}>
            Thank you for supporting handcrafted beauty.
          </div>
          <div style={{ fontSize: "9px", letterSpacing: ".2em", textTransform: "uppercase", color: "#9a8f73", marginTop: "6px" }}>
            {settings.phone} · @zories_collectibles
          </div>
        </div>
      </div>

      <InvoiceActions
        id={order.id}
        name={customer.name}
        phone={customerPhone}
        total={order.total}
        whatsapp={settings.whatsapp}
      />
    </div>
  );
}

function TotalRow({
  label,
  value,
  strong,
  muted,
}: {
  label: string;
  value: string;
  strong?: boolean;
  muted?: boolean;
}) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        padding: strong ? "8px 0 4px" : "3px 0",
        borderTop: strong ? "2px solid #E4DCC7" : undefined,
        fontWeight: strong ? 700 : 400,
        fontSize: strong ? "14px" : undefined,
        color: muted ? "#6b6552" : undefined,
      }}
    >
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}
