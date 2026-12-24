import { PageHeader } from "@/components/dashboard/page-header";
import { AdminReviewsPanel } from "@/components/admin/admin-reviews-panel";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Reviews" };

export default async function AdminReviewsPage() {
  await requireRole("admin");
  return (
    <>
      <PageHeader title="Reviews" description="Read what buyers write, and remove abusive reviews." />
      <AdminReviewsPanel />
    </>
  );
}
