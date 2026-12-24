import { PaymentResult } from "@/components/checkout/payment-result";
import { dashboardPathFor } from "@/lib/constants";
import { requireUser } from "@/lib/session";

export const metadata = { title: "Payment not completed", robots: { index: false } };

type Props = { searchParams: Promise<{ [key: string]: string | string[] | undefined }> };

export default async function PaymentCancelPage({ searchParams }: Props) {
  const { order, problem } = await searchParams;
  const orderId = typeof order === "string" && /^[a-f\d]{24}$/i.test(order) ? order : undefined;
  const user = await requireUser(orderId ? `/payment/cancel?order=${orderId}` : undefined);
  return <PaymentResult orderId={orderId} unconfirmed={problem === "unconfirmed"} ordersPath={`${dashboardPathFor(user.role)}/orders`} />;
}
