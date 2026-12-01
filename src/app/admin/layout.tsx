import { getCurrentUser, hasAdminSession } from "@/lib/auth";
import { isAdminUser } from "@/lib/auth-role";
import { AdminShell } from "@/components/admin/AdminShell";

export default async function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const user = await getCurrentUser();
  if (isAdminUser(user) || (await hasAdminSession())) {
    return <AdminShell>{children}</AdminShell>;
  }
  return <>{children}</>;
}
