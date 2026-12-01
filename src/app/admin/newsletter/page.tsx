import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { getAdminSubscribers } from "@/lib/admin-data";
import { NewsletterAdmin } from "@/components/admin/NewsletterAdmin";

export const metadata: Metadata = { title: "Admin — Newsletter" };

export default async function AdminNewsletterPage() {
  await requireAdmin();
  const subscribers = await getAdminSubscribers();
  return <NewsletterAdmin subscribers={subscribers} />;
}
