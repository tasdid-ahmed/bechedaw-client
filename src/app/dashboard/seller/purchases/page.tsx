import { PageHeader } from "@/components/dashboard/page-header";
import { OrdersPanel } from "@/components/orders/orders-panel";
import { requireRole } from "@/lib/session";

export const metadata = { title: "My purchases" };

export default async function MyPurchasesPage() {
  await requireRole("seller");
  return (
    <>
      <PageHeader title="My purchases" description="Items you bought from other sellers." />
      <OrdersPanel view="buyer" detailsPath="/dashboard/seller/orders" />
    </>
  );
}
