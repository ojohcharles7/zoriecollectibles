import { NextResponse } from "next/server";
import { getServerSupabase } from "@/lib/supabase/server";
import {
  isValidPhone,
  isValidPin,
  normalizePhone,
  pinToPassword,
  syntheticEmailForPhone,
} from "@/lib/customer-auth";
import { clientIp, rateLimit, sameOrigin } from "@/lib/rate-limit";

export async function POST(request: Request) {
  if (!sameOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }

  const limit = rateLimit(`customer-login:${clientIp(request)}`, 10, 60_000);
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Too many attempts. Please wait a minute." },
      { status: 429 },
    );
  }

  let body: { phone?: unknown; pin?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const phone = normalizePhone(typeof body.phone === "string" ? body.phone : "");
  const pin = typeof body.pin === "string" ? body.pin.trim() : "";

  if (!isValidPhone(phone) || !isValidPin(pin)) {
    await new Promise((resolve) => setTimeout(resolve, 250));
    return NextResponse.json(
      { error: "Incorrect phone number or PIN." },
      { status: 401 },
    );
  }

  const supabase = await getServerSupabase();
  if (!supabase) {
    return NextResponse.json(
      { error: "Accounts are not configured on this deployment." },
      { status: 503 },
    );
  }

  const { error } = await supabase.auth.signInWithPassword({
    email: syntheticEmailForPhone(phone),
    password: pinToPassword(pin),
  });

  if (error) {
    await new Promise((resolve) => setTimeout(resolve, 250));
    return NextResponse.json(
      { error: "Incorrect phone number or PIN." },
      { status: 401 },
    );
  }

  return NextResponse.json({ ok: true });
}
