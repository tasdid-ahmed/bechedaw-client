import { AdminOverview } from "@/components/admin/admin-overview";
import { PageHeader } from "@/components/dashboard/page-header";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Admin dashboard" };

export default async function AdminOverviewPage() {
  await requireRole("admin");
  return (
    <>
      <PageHeader title="Admin dashboard" description="How the whole marketplace is doing." />
      <AdminOverview />
    </>
  );
}