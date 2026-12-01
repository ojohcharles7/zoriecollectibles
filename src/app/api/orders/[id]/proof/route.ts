import { NextResponse } from "next/server";
import { getServerSupabase } from "@/lib/supabase/server";
import { getAdminClient } from "@/lib/supabase/admin";
import { queueEmail } from "@/lib/email";
import { serverEnv } from "@/lib/server-env";
import { clientIp, rateLimit, sameOrigin } from "@/lib/rate-limit";

type Params = Promise<{ id: string }>;

export async function POST(request: Request, { params }: { params: Params }) {
  if (!sameOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }
  if (!rateLimit(`proof:${clientIp(request)}`, 10, 60_000).ok) {
    return NextResponse.json({ error: "Too many attempts. Please wait a moment." }, { status: 429 });
  }

  const { id } = await params;
  const supabase = await getServerSupabase();
  if (!supabase) {
    return NextResponse.json({ error: "Not configured." }, { status: 503 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  }

  const { data: order, error } = await supabase
    .from("orders")
    .select("id,user_id,status")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (error || !order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }
  if (/delivered|cancel/i.test(String(order.status))) {
    return NextResponse.json({ error: "This order can no longer be updated." }, { status: 400 });
  }

  const admin = getAdminClient();
  if (!admin) {
    return NextResponse.json({ error: "Could not update order." }, { status: 500 });
  }

  const { error: updateError } = await admin
    .from("orders")
    .update({ status: "Verifying Your Payment" })
    .eq("id", id)
    .eq("user_id", user.id);

  if (updateError) {
    return NextResponse.json({ error: "Could not update order." }, { status: 500 });
  }

  const owner = serverEnv.ownerEmail;
  if (owner) {
    await queueEmail(
      owner,
      `Payment proof received — order ${id}`,
      `A customer has marked order ${id} as paid by OPay transfer. Please check the money in your OPay account (${process.env.NEXT_PUBLIC_OPAY_ACCOUNT_NUMBER || "6105601005"}), then update the order to "Being Handcrafted" in the admin dashboard.`,
    );
  }

  return NextResponse.json({ ok: true });
}
