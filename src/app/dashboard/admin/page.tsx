import { OverviewPlaceholder } from "@/components/dashboard/overview-placeholder";
import { PageHeader } from "@/components/dashboard/page-header";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Admin dashboard" };

export default async function AdminOverviewPage() {
  await requireRole("admin");
  return (
    <>
      <PageHeader title="Admin dashboard" description="Platform-wide statistics and moderation." />
      <OverviewPlaceholder items={["Total users", "Total sellers", "Total listings", "Total revenue"]} />
    </>
  );
}