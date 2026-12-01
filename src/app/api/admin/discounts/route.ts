import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminApiContext } from "@/lib/admin-api";
import { discountSchema } from "@/lib/validation";
import { sameOrigin } from "@/lib/rate-limit";

async function adminContext() {
  const { client, error } = await getAdminApiContext();
  return { supabase: client, error };
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }
  const context = await adminContext();
  if (context.error) {
    return NextResponse.json({ error: context.error }, { status: context.error === "forbidden" ? 403 : 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const parsed = discountSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a valid code and percentage (1–100)." }, { status: 400 });
  }

  const { error } = await context.supabase!.from("discounts").insert({
    code: parsed.data.code,
    pct: parsed.data.pct,
    active: parsed.data.active ?? true,
  });

  if (error) {
    const duplicate = error.code === "23505";
    return NextResponse.json(
      { error: duplicate ? "That code already exists." : error.message },
      { status: duplicate ? 409 : 500 },
    );
  }

  return NextResponse.json({ ok: true });
}

const toggleSchema = z.object({ code: z.string().trim().min(1), active: z.boolean() });

export async function PATCH(request: Request) {
  if (!sameOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }
  const context = await adminContext();
  if (context.error) {
    return NextResponse.json({ error: context.error }, { status: context.error === "forbidden" ? 403 : 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const parsed = toggleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const { error } = await context.supabase!
    .from("discounts")
    .update({ active: parsed.data.active })
    .eq("code", parsed.data.code);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  if (!sameOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }
  const context = await adminContext();
  if (context.error) {
    return NextResponse.json({ error: context.error }, { status: context.error === "forbidden" ? 403 : 401 });
  }

  let body: { code?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  if (!body.code) return NextResponse.json({ error: "Code required" }, { status: 400 });

  const { error } = await context.supabase!.from("discounts").delete().eq("code", body.code);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
