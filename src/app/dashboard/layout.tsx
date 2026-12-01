import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { isCurrentUserAdmin } from "@/lib/authorization";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const isAdmin = await isCurrentUserAdmin();
  return <DashboardShell isAdmin={isAdmin}>{children}</DashboardShell>;
}
