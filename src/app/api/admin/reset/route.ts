import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getAdminApiContext } from "@/lib/admin-api";
import { checkAdminPassword } from "@/lib/admin-auth";
import { clientIp, rateLimit, sameOrigin } from "@/lib/rate-limit";
import { DEFAULT_STORE_SETTINGS, normalizeStoreSettings } from "@/lib/settings";

const resetSchema = z.object({
  target: z.enum(["orders", "discounts", "subscribers", "products", "settings", "all"]),
  password: z.string().min(1, "Enter your admin password."),
});

const LABELS: Record<z.infer<typeof resetSchema>["target"], string> = {
  orders: "All orders have been cleared.",
  discounts: "All discount codes have been cleared.",
  subscribers: "All newsletter subscribers have been cleared.",
  products: "All products have been cleared.",
  settings: "Store settings have been reset to defaults.",
  all: "All store data has been reset.",
};

export async function POST(request: Request) {
  if (!sameOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }

  const limit = rateLimit(`admin-reset:${clientIp(request)}`, 6, 60_000);
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Too many attempts. Please wait a minute." },
      { status: 429 },
    );
  }

  const context = await getAdminApiContext();
  if (context.error) {
    return NextResponse.json(
      { error: context.error },
      { status: context.error === "forbidden" ? 403 : 401 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const parsed = resetSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Please choose what to reset and enter your password." },
      { status: 400 },
    );
  }

  if (!checkAdminPassword(parsed.data.password)) {
    await new Promise((resolve) => setTimeout(resolve, 250));
    return NextResponse.json({ error: "Incorrect admin password." }, { status: 401 });
  }

  const client = context.client!;
  const { target } = parsed.data;
  let resetSettings = null;

  try {
    if (target === "orders" || target === "all") {
      const { error } = await client.from("orders").delete().neq("id", "");
      if (error) throw new Error(error.message);
    }

    if (target === "discounts" || target === "all") {
      const { error } = await client.from("discounts").delete().neq("code", "");
      if (error) throw new Error(error.message);
    }

    if (target === "subscribers" || target === "all") {
      const { error } = await client.from("subscribers").delete().neq("email", "");
      if (error) throw new Error(error.message);
    }

    if (target === "products" || target === "all") {
      const { error } = await client.from("products").delete().neq("id", "");
      if (error) throw new Error(error.message);
    }

    if (target === "settings" || target === "all") {
      const { data, error } = await client
        .from("store_settings")
        .upsert(
          {
            id: 1,
            delivery_enabled: DEFAULT_STORE_SETTINGS.deliveryEnabled,
            delivery_methods: DEFAULT_STORE_SETTINGS.deliveryMethods,
            free_delivery_threshold: DEFAULT_STORE_SETTINGS.freeDeliveryThreshold,
            whatsapp: DEFAULT_STORE_SETTINGS.whatsapp,
            phone: DEFAULT_STORE_SETTINGS.phone,
            address: DEFAULT_STORE_SETTINGS.address,
            usd_rate: DEFAULT_STORE_SETTINGS.usdRate,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "id" },
        )
        .select("*")
        .single();
      if (error) throw new Error(error.message);
      resetSettings = normalizeStoreSettings(data as Record<string, unknown>);
    }
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Could not reset store data." },
      { status: 500 },
    );
  }

  revalidatePath("/", "layout");
  revalidatePath("/admin", "layout");

  return NextResponse.json({
    ok: true,
    message: LABELS[target],
    settings: resetSettings,
  });
}
