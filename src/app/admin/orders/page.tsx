import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { getAdminOrders } from "@/lib/admin-data";
import { OrdersAdmin } from "@/components/admin/OrdersAdmin";

export const metadata: Metadata = { title: "Admin — Orders" };

export default async function AdminOrdersPage() {
  await requireAdmin();
  const orders = await getAdminOrders();
  return <OrdersAdmin orders={orders} />;
}
