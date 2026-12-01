import { NextResponse } from "next/server";
import { getAdminClient } from "@/lib/supabase/admin";
import { NEWSLETTER_TARGET } from "@/lib/constants";
import { newsletterSchema } from "@/lib/validation";
import { clientIp, rateLimit, sameOrigin } from "@/lib/rate-limit";

export async function POST(request: Request) {
  if (!sameOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }
  if (!rateLimit(`newsletter:${clientIp(request)}`, 8, 60_000).ok) {
    return NextResponse.json({ error: "Too many requests. Please try again shortly." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const parsed = newsletterSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }

  const admin = getAdminClient();
  if (!admin) {
    return NextResponse.json({ ok: true, count: 1, target: NEWSLETTER_TARGET });
  }

  const { error } = await admin
    .from("subscribers")
    .upsert({ email: parsed.data.email }, { onConflict: "email" });

  if (error) {
    return NextResponse.json({ error: "Could not subscribe. Please try again." }, { status: 500 });
  }

  const { count } = await admin
    .from("subscribers")
    .select("email", { count: "exact", head: true });

  return NextResponse.json({ ok: true, count: count || 0, target: NEWSLETTER_TARGET });
}
