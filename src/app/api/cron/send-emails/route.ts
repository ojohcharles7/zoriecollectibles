import { NextResponse } from "next/server";
import { getAdminClient } from "@/lib/supabase/admin";
import { serverEnv } from "@/lib/server-env";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const MAX_ATTEMPTS = 5;
const BATCH_SIZE = 20;

async function sendOne(job: { recipient: string; subject: string; body: string }) {
  const key = serverEnv.resendApiKey;
  if (!key) return { ok: false, retry: true, error: "RESEND_API_KEY not set" };

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: serverEnv.emailFrom,
      to: job.recipient,
      subject: job.subject,
      text: job.body,
    }),
  });

  if (response.ok) return { ok: true, retry: false };
  const permanent = response.status >= 400 && response.status < 500 && response.status !== 429;
  const detail = (await response.text()).slice(0, 300);
  return { ok: false, retry: !permanent, error: `HTTP ${response.status} ${detail}` };
}

async function handle(request: Request) {
  const secret = serverEnv.cronSecret;
  const auth = request.headers.get("authorization") || "";
  const provided = auth.startsWith("Bearer ") ? auth.slice(7) : request.headers.get("x-cron-secret") || "";
  const isVercelCron = request.headers.get("x-vercel-cron") === "1";

  if (secret ? provided !== secret : !isVercelCron && process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const admin = getAdminClient();
  if (!admin) {
    return NextResponse.json({ ok: true, sent: 0, skipped: "supabase not configured" });
  }

  const budget = serverEnv.dailyEmailBudget;
  const startOfDay = new Date();
  startOfDay.setUTCHours(0, 0, 0, 0);

  const { count } = await admin
    .from("email_queue")
    .select("id", { count: "exact", head: true })
    .eq("status", "sent")
    .gte("sent_at", startOfDay.toISOString());

  let sentToday = count || 0;
  if (sentToday >= budget) {
    return NextResponse.json({ ok: true, sent: 0, skipped: "budget reached", sentToday, budget });
  }

  const { data: pending, error } = await admin
    .from("email_queue")
    .select("*")
    .eq("status", "pending")
    .order("created_at", { ascending: true })
    .limit(BATCH_SIZE);

  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }

  let sent = 0;
  for (const job of pending || []) {
    if (sentToday >= budget) break;
    const result = await sendOne(job);
    const now = new Date().toISOString();
    if (result.ok) {
      await admin.from("email_queue").update({ status: "sent", sent_at: now }).eq("id", job.id);
      sent += 1;
      sentToday += 1;
    } else {
      const attempts = Number(job.attempts || 0) + 1;
      const status = !result.retry || attempts >= MAX_ATTEMPTS ? "failed" : "pending";
      await admin
        .from("email_queue")
        .update({ attempts, error: result.error || "", status })
        .eq("id", job.id);
    }
  }

  return NextResponse.json({
    ok: true,
    sent,
    sentToday,
    budget,
    remaining: Math.max(0, budget - sentToday),
  });
}

export async function GET(request: Request) {
  return handle(request);
}

export async function POST(request: Request) {
  return handle(request);
}
