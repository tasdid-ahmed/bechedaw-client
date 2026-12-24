import { PageHeader } from "@/components/dashboard/page-header";
import { OrdersPanel } from "@/components/orders/orders-panel";
import { requireBuyer } from "@/lib/session";

export const metadata = { title: "My orders" };

export default async function MyOrdersPage() {
  await requireBuyer();
  return (
    <>
      <PageHeader title="My orders" description="Everything you bought, and where each item is now." />
      <OrdersPanel view="buyer" detailsPath="/dashboard/user/orders" />
    </>
  );
}
