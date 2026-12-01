import { NextResponse } from "next/server";
import { getDiscounts } from "@/lib/catalog";

export const revalidate = 60;

export async function GET() {
  return NextResponse.json({ discounts: await getDiscounts() });
}
