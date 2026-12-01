import { NextResponse } from "next/server";
import { getAdminClient } from "@/lib/supabase/admin";
import { getServerSupabase } from "@/lib/supabase/server";
import {
  isSecurityQuestionKey,
  isValidPhone,
  isValidPin,
  normalizePhone,
  normalizeSecurityAnswer,
  pinToPassword,
  syntheticEmailForPhone,
} from "@/lib/customer-auth";
import { hashSecurityAnswer } from "@/lib/customer-security";
import { clientIp, rateLimit, sameOrigin } from "@/lib/rate-limit";

export async function POST(request: Request) {
  if (!sameOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }

  const limit = rateLimit(`customer-register:${clientIp(request)}`, 8, 60_000);
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Too many attempts. Please wait a minute." },
      { status: 429 },
    );
  }

  let body: {
    name?: unknown;
    phone?: unknown;
    pin?: unknown;
    question?: unknown;
    answer?: unknown;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const phone = normalizePhone(typeof body.phone === "string" ? body.phone : "");
  const pin = typeof body.pin === "string" ? body.pin.trim() : "";
  const question = typeof body.question === "string" ? body.question : "";
  const answer =
    typeof body.answer === "string" ? normalizeSecurityAnswer(body.answer) : "";

  if (name.length < 2 || name.length > 120) {
    return NextResponse.json({ error: "Please enter your full name." }, { status: 400 });
  }
  if (!isValidPhone(phone)) {
    return NextResponse.json({ error: "Please enter a valid phone number." }, { status: 400 });
  }
  if (!isValidPin(pin)) {
    return NextResponse.json(
      { error: "Your PIN must be 4 or 6 digits." },
      { status: 400 },
    );
  }
  if (!isSecurityQuestionKey(question)) {
    return NextResponse.json(
      { error: "Please choose a security question." },
      { status: 400 },
    );
  }
  if (answer.length < 2 || answer.length > 120) {
    return NextResponse.json(
      { error: "Please enter a valid answer to your security question." },
      { status: 400 },
    );
  }

  const phoneLimit = rateLimit(`customer-register-phone:${phone}`, 5, 60_000);
  if (!phoneLimit.ok) {
    return NextResponse.json(
      { error: "Too many attempts. Please wait a minute." },
      { status: 429 },
    );
  }

  const email = syntheticEmailForPhone(phone);
  const password = pinToPassword(pin);
  const admin = getAdminClient();

  if (!admin) {
    return NextResponse.json(
      { error: "Account creation is not configured on this deployment." },
      { status: 503 },
    );
  }

  const { data: created, error: createError } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: name, phone, security_question: question },
  });

  if (createError || !created.user) {
    if (createError && /already|exists|registered/i.test(createError.message)) {
      return NextResponse.json(
        { error: "An account with this phone number already exists. Sign in instead." },
        { status: 409 },
      );
    }
    return NextResponse.json(
      { error: createError?.message || "Could not create your account." },
      { status: 400 },
    );
  }

  const { hash, salt } = hashSecurityAnswer(answer);
  const { error: securityError } = await admin.from("customer_security").insert({
    user_id: created.user.id,
    phone,
    question_key: question,
    answer_hash: hash,
    answer_salt: salt,
  });

  if (securityError) {
    await admin.auth.admin.deleteUser(created.user.id);
    return NextResponse.json(
      { error: "Could not save your security question. Please try again." },
      { status: 500 },
    );
  }

  const supabase = await getServerSupabase();
  if (!supabase) {
    return NextResponse.json(
      { error: "Account creation is not configured on this deployment." },
      { status: 503 },
    );
  }

  const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
  if (signInError) {
    return NextResponse.json(
      { error: "Account created, but automatic sign-in failed. Please sign in." },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true });
}
