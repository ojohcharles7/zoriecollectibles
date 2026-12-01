import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { getAdminStoreSettings } from "@/lib/admin-data";
import { SettingsAdmin } from "@/components/admin/SettingsAdmin";

export const metadata: Metadata = { title: "Admin — Settings" };

export default async function AdminSettingsPage() {
  await requireAdmin();
  const settings = await getAdminStoreSettings();
  return <SettingsAdmin settings={settings} />;
}
