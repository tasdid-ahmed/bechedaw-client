import { PageHeader } from "@/components/dashboard/page-header";
import { OrdersPanel } from "@/components/orders/orders-panel";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Orders" };

export default async function AdminOrdersPage() {
  await requireRole("admin");
  return (
    <>
      <PageHeader title="Orders" description="Every order on the marketplace. Open one to handle its refund request." />
      <OrdersPanel view="admin" detailsPath="/dashboard/admin/orders" />
    </>
  );
}
