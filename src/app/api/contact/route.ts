import { NextResponse } from "next/server";
import { getPublicClient } from "@/lib/supabase/public";
import { queueEmail } from "@/lib/email";
import { serverEnv } from "@/lib/server-env";
import { contactSchema } from "@/lib/validation";
import { clientIp, rateLimit, sameOrigin } from "@/lib/rate-limit";

export async function POST(request: Request) {
  if (!sameOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }
  if (!rateLimit(`contact:${clientIp(request)}`, 5, 60_000).ok) {
    return NextResponse.json({ error: "Too many messages. Please try again later." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please fill in your name, email and message." }, { status: 400 });
  }

  const { name, email, message } = parsed.data;
  const supabase = getPublicClient();
  if (supabase) {
    const { error } = await supabase.from("contact_messages").insert({ name, email, message });
    if (error) {
      return NextResponse.json({ error: "Something went wrong. Please email us directly." }, { status: 500 });
    }
  }

  const owner = serverEnv.ownerEmail;
  if (owner) {
    await queueEmail(owner, `Contact message from ${name || email}`, `From: ${name} (${email})\n\n${message}`);
  }

  return NextResponse.json({ ok: true });
}
