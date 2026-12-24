import { PageHeader } from "@/components/dashboard/page-header";
import { OrdersPanel, type OrdersOf } from "@/components/orders/orders-panel";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Orders" };

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  await requireRole("admin");
  const params = await searchParams;
  const isId = (value: unknown): value is string => typeof value === "string" && /^[a-f\d]{24}$/i.test(value);
  const { seller, buyer } = params;
  const of: OrdersOf | undefined = isId(seller) ? { as: "seller", id: seller } : isId(buyer) ? { as: "buyer", id: buyer } : undefined;
  return (
    <>
      <PageHeader title="Orders" description="Every order on the marketplace. Open one to handle its refund request." />
      {/* The key resets search, filters and page when switching between one person and everybody. */}
      <OrdersPanel key={of ? `${of.as}-${of.id}` : "all"} view="admin" detailsPath="/dashboard/admin/orders" of={of} />
    </>
  );
}
