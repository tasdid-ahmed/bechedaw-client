import { AdminListingsPanel } from "@/components/admin/admin-listings-panel";
import { PageHeader } from "@/components/dashboard/page-header";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Manage Listings" };

export default async function AdminListingsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  await requireRole("admin");
  const { seller } = await searchParams;
  const sellerId = typeof seller === "string" && /^[a-f\d]{24}$/i.test(seller) ? seller : undefined;
  return (
    <>
      <PageHeader title="Manage listings" description="Approve or reject new listings, feature the best ones, and remove bad ones." />
      {/* The key resets search, filters and page when switching between one seller and all sellers. */}
      <AdminListingsPanel key={sellerId ?? "all"} sellerId={sellerId} />
    </>
  );
}
