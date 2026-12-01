import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminApiContext } from "@/lib/admin-api";
import { getAdminClient } from "@/lib/supabase/admin";
import { NEWSLETTER_TARGET } from "@/lib/constants";
import { sameOrigin } from "@/lib/rate-limit";

const newsletterSchema = z.object({
  subject: z.string().trim().min(1).max(200),
  body: z.string().trim().min(1).max(10_000),
});

export async function POST(request: Request) {
  if (!sameOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }

  const context = await getAdminApiContext();
  if (context.error) {
    const status =
      context.error === "not_configured" ? 503 : context.error === "forbidden" ? 403 : 401;
    return NextResponse.json({ error: context.error }, { status });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const parsed = newsletterSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Subject and message are required." }, { status: 400 });
  }

  const admin = getAdminClient();
  if (!admin) return NextResponse.json({ error: "Email queue is not configured." }, { status: 503 });

  const { count } = await admin
    .from("subscribers")
    .select("email", { count: "exact", head: true });

  const total = count || 0;
  if (total < NEWSLETTER_TARGET) {
    return NextResponse.json({ ok: false, error: "waitlist", count: total, target: NEWSLETTER_TARGET });
  }

  const { data: subscribers } = await admin.from("subscribers").select("email");
  const recipients = (subscribers || [])
    .map((row) => String(row.email || ""))
    .filter(Boolean);

  if (!recipients.length) {
    return NextResponse.json({ ok: false, error: "no subscribers", count: 0, target: NEWSLETTER_TARGET });
  }

  const { error } = await admin.from("email_queue").insert(
    recipients.map((recipient) => ({
      recipient,
      subject: parsed.data.subject,
      body: parsed.data.body,
    })),
  );

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await admin
    .from("newsletter_sends")
    .insert({ recipient_count: recipients.length, subject: parsed.data.subject });

  return NextResponse.json({ ok: true, count: recipients.length, target: NEWSLETTER_TARGET });
}
