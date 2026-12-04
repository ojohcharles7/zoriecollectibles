import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { getAdminOrders, getAdminSignupUsers } from "@/lib/admin-data";
import { phonePrefill } from "@/lib/customer-auth";
import { CustomersAdmin, type OrderCustomer } from "@/components/admin/CustomersAdmin";

export const metadata: Metadata = { title: "Admin — Customers" };

export default async function AdminCustomersPage() {
  await requireAdmin();
  const [signups, orders] = await Promise.all([getAdminSignupUsers(), getAdminOrders()]);

  const byEmail = new Map<string, OrderCustomer>();
  for (const order of orders) {
    const email = order.customer?.email;
    if (!email) continue;
    const key = email.toLowerCase();
    const current = byEmail.get(key) || {
      name: order.customer?.name || "",
      email,
      phone: phonePrefill(order.customer?.phone),
      orders: 0,
      spent: 0,
    };
    current.orders += 1;
    current.spent += Number(order.total || 0);
    byEmail.set(key, current);
  }
  const customers = Array.from(byEmail.values());

  return <CustomersAdmin signups={signups} customers={customers} />;
}
