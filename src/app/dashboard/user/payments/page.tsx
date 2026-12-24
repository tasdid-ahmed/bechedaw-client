import { PageHeader } from "@/components/dashboard/page-header";
import { PaymentsPanel } from "@/components/orders/payments-panel";
import { requireBuyer } from "@/lib/session";

export const metadata = { title: "Payments" };

export default async function PaymentsPage() {
  await requireBuyer();
  return (
    <>
      <PageHeader title="Payments" description="What you paid, and what was refunded." />
      <PaymentsPanel view="buyer" detailsPath="/dashboard/user/orders" />
    </>
  );
}
