import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { getAdminProducts } from "@/lib/admin-data";
import { ProductsAdmin } from "@/components/admin/ProductsAdmin";

export const metadata: Metadata = { title: "Admin — Products" };

export default async function AdminProductsPage() {
  await requireAdmin();
  const products = await getAdminProducts();
  return <ProductsAdmin products={products} />;
}
