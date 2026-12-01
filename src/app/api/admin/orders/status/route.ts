import { NextResponse } from "next/server";
import { getAdminApiContext } from "@/lib/admin-api";
import { statusSchema } from "@/lib/validation";
import { sameOrigin } from "@/lib/rate-limit";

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
  const supabase = context.client!;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const parsed = statusSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid status." }, { status: 400 });
  }

  const { error } = await supabase
    .from("orders")
    .update({ status: parsed.data.status })
    .eq("id", parsed.data.id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
