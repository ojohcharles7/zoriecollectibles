import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { OrderView } from "@/components/storefront/OrderView";

export const metadata: Metadata = { title: "Order" };

type Params = Promise<{ id: string }>;
type SearchParams = Promise<{ new?: string }>;

export default async function OrderPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const { id } = await params;
  const query = await searchParams;
  await requireUser(`/account/orders/${id}`);
  return <OrderView orderId={id} isNew={query.new === "1"} />;
}
