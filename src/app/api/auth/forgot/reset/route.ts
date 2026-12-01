import { NextResponse } from "next/server";
import { getAdminClient } from "@/lib/supabase/admin";
import {
  isValidPhone,
  isValidPin,
  normalizePhone,
  pinToPassword,
} from "@/lib/customer-auth";
import { verifySecurityAnswer } from "@/lib/customer-security";
import { clientIp, rateLimit, sameOrigin } from "@/lib/rate-limit";

export async function POST(request: Request) {
  if (!sameOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }

  const limit = rateLimit(`customer-forgot-reset:${clientIp(request)}`, 10, 60_000);
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Too many attempts. Please wait a minute." },
      { status: 429 },
    );
  }

  let body: {
    phone?: unknown;
    answer?: unknown;
    pin?: unknown;
    confirmPin?: unknown;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const phone = normalizePhone(typeof body.phone === "string" ? body.phone : "");
  const answer = typeof body.answer === "string" ? body.answer.trim() : "";
  const pin = typeof body.pin === "string" ? body.pin.trim() : "";
  const confirmPin = typeof body.confirmPin === "string" ? body.confirmPin.trim() : "";

  if (!isValidPhone(phone)) {
    return NextResponse.json({ error: "Please enter a valid phone number." }, { status: 400 });
  }
  if (answer.length < 2) {
    return NextResponse.json(
      { error: "Please enter your security answer." },
      { status: 400 },
    );
  }
  if (!isValidPin(pin)) {
    return NextResponse.json(
      { error: "Your new PIN must be 4 or 6 digits." },
      { status: 400 },
    );
  }
  if (pin !== confirmPin) {
    return NextResponse.json({ error: "Your new PINs do not match." }, { status: 400 });
  }

  const phoneLimit = rateLimit(`customer-forgot-reset-phone:${phone}`, 6, 60_000);
  if (!phoneLimit.ok) {
    return NextResponse.json(
      { error: "Too many attempts. Please wait a minute." },
      { status: 429 },
    );
  }

  const admin = getAdminClient();
  if (!admin) {
    return NextResponse.json(
      { error: "PIN reset is not configured on this deployment." },
      { status: 503 },
    );
  }

  const { data, error } = await admin
    .from("customer_security")
    .select("user_id, answer_hash, answer_salt")
    .eq("phone", phone)
    .maybeSingle();

  if (error) {
    return NextResponse.json(
      { error: "Could not reset your PIN. Please try again." },
      { status: 500 },
    );
  }

  if (!data) {
    return NextResponse.json(
      { error: "No account found for this phone number." },
      { status: 404 },
    );
  }

  const matches = verifySecurityAnswer(
    answer,
    String(data.answer_hash),
    String(data.answer_salt),
  );

  if (!matches) {
    await new Promise((resolve) => setTimeout(resolve, 250));
    return NextResponse.json(
      { error: "That answer does not match our records." },
      { status: 400 },
    );
  }

  const { error: updateError } = await admin.auth.admin.updateUserById(String(data.user_id), {
    password: pinToPassword(pin),
  });

  if (updateError) {
    return NextResponse.json(
      { error: "Could not update your PIN. Please try again." },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true });
}
