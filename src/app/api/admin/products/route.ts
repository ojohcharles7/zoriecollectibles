import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminApiContext } from "@/lib/admin-api";
import { productSchema } from "@/lib/validation";
import { sameOrigin } from "@/lib/rate-limit";
import { uid } from "@/lib/utils";

function revalidateStorefront(id?: string) {
  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath("/custom");
  if (id) revalidatePath(`/product/${id}`);
}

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

  const parsed = productSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please check the product details." }, { status: 400 });
  }

  const id = parsed.data.id || `p${uid()}`;
  const row = {
    id,
    name: parsed.data.name,
    cat: parsed.data.cat,
    price: parsed.data.price,
    stock: parsed.data.stock,
    img: parsed.data.img,
    description: parsed.data.description,
    sizes: parsed.data.sizes.length ? parsed.data.sizes : ["One size"],
    tags: parsed.data.tags || [],
    customizable: Boolean(parsed.data.customizable),
  };

  const { data, error } = await context.supabase!
    .from("products")
    .upsert(row)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  revalidateStorefront(id);

  return NextResponse.json({ ok: true, product: data });
}

export async function DELETE(request: Request) {
  if (!sameOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }
  const context = await adminContext();
  if (context.error) {
    return NextResponse.json({ error: context.error }, { status: context.error === "forbidden" ? 403 : 401 });
  }

  let body: { id?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  if (!body.id) {
    return NextResponse.json({ error: "Product id required" }, { status: 400 });
  }

  const { error } = await context.supabase!.from("products").delete().eq("id", body.id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  revalidateStorefront(body.id);
  return NextResponse.json({ ok: true });
}
