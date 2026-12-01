import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminApiContext } from "@/lib/admin-api";
import { sameOrigin } from "@/lib/rate-limit";
import { normalizeStoreSettings } from "@/lib/settings";
import { storeSettingsSchema } from "@/lib/validation";

export async function PATCH(request: Request) {
  if (!sameOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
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

  const parsed = storeSettingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Please check the settings values." },
      { status: 400 },
    );
  }

  const { data, error } = await context.client!
    .from("store_settings")
    .upsert(
      {
        id: 1,
        delivery_enabled: parsed.data.deliveryEnabled,
        home_delivery_fee: parsed.data.homeDeliveryFee,
        pickup_fee: parsed.data.pickupFee,
        free_delivery_threshold: parsed.data.freeDeliveryThreshold,
        whatsapp: parsed.data.whatsapp,
        phone: parsed.data.phone,
        address: parsed.data.address,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" },
    )
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Storefront pages read these values in the shared layout.
  revalidatePath("/", "layout");

  return NextResponse.json({ ok: true, settings: normalizeStoreSettings(data as Record<string, unknown>) });
}
