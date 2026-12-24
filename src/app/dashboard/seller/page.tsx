import { PageHeader } from "@/components/dashboard/page-header";
import { SellerOverview } from "@/components/dashboard/seller-overview";
import { RecentOrders } from "@/components/orders/recent-orders";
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
      <SellerOverview />
      <RecentOrders
        endpoint="/seller/sales"
        listPath="/dashboard/seller/sales"
        detailsPath="/dashboard/seller/orders"
        emptyText="No sales yet. Paid orders for your listings show up here."
      />
    </>
  );
}