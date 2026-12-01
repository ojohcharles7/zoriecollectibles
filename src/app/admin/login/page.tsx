import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser, hasAdminSession } from "@/lib/auth";
import { isAdminUser } from "@/lib/auth-role";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";

export const metadata: Metadata = { title: "Admin Sign In" };

type SearchParams = Promise<{ error?: string }>;

export default async function AdminLoginPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const user = await getCurrentUser();
  if (isAdminUser(user) || (await hasAdminSession())) redirect("/admin");
  return <AdminLoginForm forbidden={params.error === "forbidden"} />;
}
