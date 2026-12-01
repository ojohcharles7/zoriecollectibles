import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { getAdminDiscounts } from "@/lib/admin-data";
import { DiscountsAdmin } from "@/components/admin/DiscountsAdmin";

export const metadata: Metadata = { title: "Admin — Discounts" };

export default async function AdminDiscountsPage() {
  await requireAdmin();
  const discounts = await getAdminDiscounts();
  return <DiscountsAdmin discounts={discounts} />;
}
