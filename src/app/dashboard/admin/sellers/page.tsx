import { AdminSellersPanel } from "@/components/admin/admin-sellers-panel";
import { PageHeader } from "@/components/dashboard/page-header";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Manage Sellers" };

export default async function AdminSellersPage() {
  await requireRole("admin");
  return (
    <>
      <PageHeader title="Manage sellers" description="Review applications, approve or reject sellers, and ban accounts." />
      <AdminSellersPanel />
    </>
  );
}