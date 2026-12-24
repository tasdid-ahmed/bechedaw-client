import { OrderDetails } from "@/components/orders/order-details";
import { requireBuyer } from "@/lib/session";

export const metadata = { title: "Order details" };

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  await requireBuyer();
  const { id } = await params;
  // The key starts fresh when a notification opens another order from this page.
  return <OrderDetails key={id} id={id} role="user" />;
}
