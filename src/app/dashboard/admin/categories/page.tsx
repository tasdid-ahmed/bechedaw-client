import { AdminCategoriesPanel } from "@/components/admin/admin-categories-panel";
import { PageHeader } from "@/components/dashboard/page-header";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Manage Categories" };

export default async function AdminCategoriesPage() {
  await requireRole("admin");
  return (
    <>
      <PageHeader title="Manage categories" description="Create, edit, deactivate and delete listing categories." />
      <AdminCategoriesPanel />
    </>
  );
}