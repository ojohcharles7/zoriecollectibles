import { NextResponse } from "next/server";
import { getAdminClient } from "@/lib/supabase/admin";
import {
  isValidPhone,
  normalizePhone,
  securityQuestionLabel,
} from "@/lib/customer-auth";
import { clientIp, rateLimit, sameOrigin } from "@/lib/rate-limit";

export async function POST(request: Request) {
  if (!sameOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }

  const limit = rateLimit(`customer-forgot-start:${clientIp(request)}`, 10, 60_000);
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Too many attempts. Please wait a minute." },
      { status: 429 },
    );
  }

  let body: { phone?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const phone = normalizePhone(typeof body.phone === "string" ? body.phone : "");
  if (!isValidPhone(phone)) {
    return NextResponse.json({ error: "Please enter a valid phone number." }, { status: 400 });
  }

  const phoneLimit = rateLimit(`customer-forgot-start-phone:${phone}`, 6, 60_000);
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
    .select("question_key")
    .eq("phone", phone)
    .maybeSingle();

  if (error) {
    return NextResponse.json(
      { error: "Could not load your security question. Please try again." },
      { status: 500 },
    );
  }

  if (!data) {
    return NextResponse.json(
      { error: "No account found for this phone number." },
      { status: 404 },
    );
  }

  const questionKey = String(data.question_key);
  return NextResponse.json({
    question: questionKey,
    label: securityQuestionLabel(questionKey),
  });
}
