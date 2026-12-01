import "server-only";

import { getAdminClient } from "./supabase/admin";
import { serverEnv } from "./server-env";
import { naira } from "./format";
import type { Order } from "./types";

export async function queueEmail(recipient: string, subject: string, body: string) {
  if (!recipient) return;
  const admin = getAdminClient();
  if (!admin) {
    console.warn("email skipped: SUPABASE_SERVICE_ROLE_KEY is not configured");
    return;
  }
  const { error } = await admin
    .from("email_queue")
    .insert({ recipient, subject, body });
  if (error) console.error("queue email failed:", error.message);
}

export async function sendOrderNotifications(order: Order) {
  const owner = serverEnv.ownerEmail;
  const customer = order.customer || ({} as Order["customer"]);
  const itemLines = (order.items || [])
    .map((item) => `- ${item.qty} x ${item.name}`)
    .join("\n");
  const paid =
    order.paymethod === "paystack"
      ? "Paystack"
      : order.paymethod === "opay"
        ? "OPay"
        : order.paymethod || "Transfer";

  if (owner) {
    await queueEmail(
      owner,
      `New order ${order.id} — Zorie Collectibles`,
      `New order ${order.id}\nTotal: ${naira(order.total)}\nPayment: ${paid}${
        order.payref ? ` (ref ${order.payref})` : ""
      }\n\nCustomer: ${customer.name} (${customer.phone})\nEmail: ${
        customer.email
      }\nAddress: ${customer.address}, ${customer.city} (${
        customer.method
      })\n\nItems:\n${itemLines}`,
    );
  }

  if (customer.email) {
    await queueEmail(
      customer.email,
      `Order confirmed — ${order.id} · Zorie Collectibles`,
      `Thank you ${customer.name}!\n\nYour order ${order.id} has been received.\nTotal: ${naira(
        order.total,
      )}\nPayment: ${paid}\n\nWe will contact you shortly about delivery.\n\n— Zorie Collectibles`,
    );
  }
}
