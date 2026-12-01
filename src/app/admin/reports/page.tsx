import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { getAdminOrders, getAdminProducts } from "@/lib/admin-data";
import { ReportsAdmin } from "@/components/admin/ReportsAdmin";

export const metadata: Metadata = { title: "Admin — Reports" };

export default async function AdminReportsPage() {
  await requireAdmin();
  const [orders, products] = await Promise.all([getAdminOrders(), getAdminProducts()]);
  return <ReportsAdmin orders={orders} products={products} />;
}
