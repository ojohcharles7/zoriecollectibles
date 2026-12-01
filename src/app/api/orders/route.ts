import { NextResponse } from "next/server";
import { getServerSupabase } from "@/lib/supabase/server";
import { priceOrder, OrderValidationError } from "@/lib/orders";
import { sendOrderNotifications } from "@/lib/email";
import { checkoutSchema } from "@/lib/validation";
import { clientIp, rateLimit, sameOrigin } from "@/lib/rate-limit";
import { orderId } from "@/lib/utils";

export async function POST(request: Request) {
  if (!sameOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }
  if (!rateLimit(`orders:${clientIp(request)}`, 10, 60_000).ok) {
    return NextResponse.json({ error: "Too many attempts. Please wait a moment." }, { status: 429 });
  }

  const supabase = await getServerSupabase();
  if (!supabase) {
    return NextResponse.json({ error: "Checkout is not configured." }, { status: 503 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Please sign in to place an order." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please check your delivery details." }, { status: 400 });
  }

  let priced;
  try {
    priced = await priceOrder(parsed.data);
  } catch (error) {
    if (error instanceof OrderValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json({ error: "Could not price your order." }, { status: 500 });
  }

  const row = {
    id: orderId(),
    date: new Date().toISOString(),
    customer: parsed.data.customer,
    items: priced.items,
    subtotal: priced.subtotal,
    discount: priced.discount,
    delivery: priced.delivery,
    total: priced.total,
    paymethod: "opay",
    payref: "",
    status: priced.total <= 0 ? "Being Handcrafted" : "Awaiting Payment",
    user_id: user.id,
  };

  const { data: order, error } = await supabase.from("orders").insert(row).select().single();
  if (error || !order) {
    return NextResponse.json({ error: "Could not save your order. Please try again." }, { status: 500 });
  }

  try {
    await supabase.from("user_profiles").upsert({
      id: user.id,
      address: parsed.data.customer.address,
      city: parsed.data.customer.city,
      delivery_method: parsed.data.customer.method,
      updated_at: new Date().toISOString(),
    });
  } catch {
    // non-critical
  }

  await sendOrderNotifications(order as never);

  return NextResponse.json({ ok: true, order });
}
