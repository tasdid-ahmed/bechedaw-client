import { OverviewPlaceholder } from "@/components/dashboard/overview-placeholder";
import { PageHeader } from "@/components/dashboard/page-header";
import { SellerStatusCard } from "@/components/dashboard/seller-status-card";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Seller dashboard" };

export default async function SellerOverviewPage() {
  const user = await requireRole("seller");

  if (user.sellerStatus !== "approved") {
    return (
      <>
        <PageHeader title="Seller account" description="Your application status." />
        <SellerStatusCard status={user.sellerStatus} />
      </>
    );
  }

  return (
    <>
      <PageHeader title="Seller dashboard" description="Listings, sales and revenue at a glance." />
      <OverviewPlaceholder items={["Total listings", "Orders received", "Revenue", "Pending shipments"]} />
    </>
  );
}