import { redirect } from "next/navigation";
import { OrderDetails } from "@/components/orders/order-details";
import { requireBuyer, requireUser } from "@/lib/session";

export const metadata = { title: "Order details" };

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  // Old notifications of a buyer who became a seller still point here.
  if ((await requireUser()).role === "seller") redirect(`/dashboard/seller/orders/${encodeURIComponent(id)}`);
  await requireBuyer();
  // The key starts fresh when a notification opens another order from this page.
  return <OrderDetails key={id} id={id} role="user" />;
}
