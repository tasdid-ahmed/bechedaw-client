import { RevenueTotal } from "@/components/admin/revenue-total";
import { PageHeader } from "@/components/dashboard/page-header";
import { PaymentsPanel } from "@/components/orders/payments-panel";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Transactions" };

export default async function AdminTransactionsPage() {
  await requireRole("admin");
  return (
    <>
      <PageHeader title="Transactions" description="Every card payment on the marketplace." />
      <RevenueTotal />
      <PaymentsPanel view="admin" detailsPath="/dashboard/admin/orders" />
    </>
  );
}
