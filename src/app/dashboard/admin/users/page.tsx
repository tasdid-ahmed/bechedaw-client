import { AdminUsersPanel } from "@/components/admin/admin-users-panel";
import { PageHeader } from "@/components/dashboard/page-header";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Manage Users" };

export default async function AdminUsersPage() {
  await requireRole("admin");
  return (
    <>
      <PageHeader title="Manage users" description="Search buyers, view details, ban or unban, and promote to seller." />
      <AdminUsersPanel />
    </>
  );
}