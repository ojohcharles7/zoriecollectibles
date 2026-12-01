import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { getServerSupabase } from "@/lib/supabase/server";
import { isSyntheticEmail, phonePrefill } from "@/lib/customer-auth";
import { getStoreSettings } from "@/lib/settings";
import { CheckoutForm } from "@/components/storefront/CheckoutForm";

export const metadata: Metadata = { title: "Checkout" };

export default async function CheckoutPage() {
  const user = await requireUser("/checkout");
  const meta = (user.user_metadata || {}) as Record<string, unknown>;

  type Profile = { address: string; city: string; delivery_method: string };
  let profile: Profile | null = null;
  const supabase = await getServerSupabase();
  if (supabase) {
    const { data } = await supabase
      .from("user_profiles")
      .select("address,city,delivery_method")
      .eq("id", user.id)
      .maybeSingle();
    if (data) profile = data as Profile;
  }

  return (
    <CheckoutForm
      user={{
        id: user.id,
        name: String(meta.full_name || ""),
        email:
          user.email && !isSyntheticEmail(user.email)
            ? user.email
            : String(meta.contact_email || ""),
        phone: phonePrefill(meta.phone),
      }}
      profile={profile}
      deliverySettings={await getStoreSettings()}
    />
  );
}
