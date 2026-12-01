import { NextResponse } from "next/server";
import { getProducts } from "@/lib/catalog";

export const dynamic = "force-dynamic";

const noStore = {
  "Cache-Control": "no-store, max-age=0, must-revalidate",
  "CDN-Cache-Control": "no-store",
};

export async function GET() {
  const products = await getProducts();
  return NextResponse.json({ products }, { headers: noStore });
}
