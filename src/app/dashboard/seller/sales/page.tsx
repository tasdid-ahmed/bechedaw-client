import { PageHeader } from "@/components/dashboard/page-header";
import { OrdersPanel } from "@/components/orders/orders-panel";
import { requireApprovedSeller } from "@/lib/session";

export const metadata = { title: "My sales" };

export default async function MySalesPage() {
  await requireApprovedSeller();
  return (
    <>
      <PageHeader title="My sales" description="Paid orders for your listings. Ship them and keep the buyer up to date." />
      <OrdersPanel view="seller" detailsPath="/dashboard/seller/orders" />
    </>
  );
}
