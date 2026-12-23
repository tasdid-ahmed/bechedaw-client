import { OverviewPlaceholder } from "@/components/dashboard/overview-placeholder";
import { PageHeader } from "@/components/dashboard/page-header";
import { SellerApplicationPanel } from "@/components/seller/seller-application-panel";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Seller dashboard" };

export default async function SellerOverviewPage() {
  const user = await requireRole("seller");

  if (user.sellerStatus !== "approved") {
    return (
      <>
        <PageHeader title="Seller account" description="Your seller application status." />
        <SellerApplicationPanel role="seller" />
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