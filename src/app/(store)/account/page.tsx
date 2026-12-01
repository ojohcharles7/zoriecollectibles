import type { Metadata } from "next";
import { AuthForm } from "@/components/forms/AuthForm";
import { AccountView } from "@/components/storefront/AccountView";
import { getCurrentUser } from "@/lib/auth";
import { phonePrefill } from "@/lib/customer-auth";

export const metadata: Metadata = { title: "My Account" };

type SearchParams = Promise<{ next?: string }>;

export default async function AccountPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const user = await getCurrentUser();

  if (!user) {
    return <AuthForm nextPath={params.next || "/account"} />;
  }

  const meta = (user.user_metadata || {}) as Record<string, unknown>;
  return (
    <AccountView
      user={{
        id: user.id,
        name: String(meta.full_name || "there"),
        phone: phonePrefill(meta.phone),
      }}
    />
  );
}
