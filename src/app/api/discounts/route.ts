import { NextResponse } from "next/server";
import { getDiscounts } from "@/lib/catalog";

export const dynamic = "force-dynamic";

const noStore = {
  "Cache-Control": "no-store, max-age=0, must-revalidate",
  "CDN-Cache-Control": "no-store",
};

export async function GET() {
  return NextResponse.json({ discounts: await getDiscounts() }, { headers: noStore });
}
