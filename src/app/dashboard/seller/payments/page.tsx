import { PageHeader } from "@/components/dashboard/page-header";
import { PaymentsPanel } from "@/components/orders/payments-panel";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Payments" };

const ORDER_PAGE = "/dashboard/seller/orders";

export default async function SellerPaymentsPage() {
  const user = await requireRole("seller");
  // A seller who is still waiting for approval can already buy, but has no sales.
  if (user.sellerStatus !== "approved") {
    return (
      <>
        <PageHeader title="Payments" description="What you paid, and what was refunded." />
        <PaymentsPanel view="buyer" detailsPath={ORDER_PAGE} />
      </>
    );
  }
  return (
    <>
      <PageHeader title="Payments" description="Money from your sales, and what you paid for your own purchases." />
      <Tabs defaultValue="received">
        <TabsList className="mb-4">
          <TabsTrigger value="received">Received</TabsTrigger>
          <TabsTrigger value="made">Made</TabsTrigger>
        </TabsList>
        <TabsContent value="received">
          <PaymentsPanel view="seller" detailsPath={ORDER_PAGE} />
        </TabsContent>
        <TabsContent value="made">
          <PaymentsPanel view="buyer" detailsPath={ORDER_PAGE} />
        </TabsContent>
      </Tabs>
    </>
  );
}
