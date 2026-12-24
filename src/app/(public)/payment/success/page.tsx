import { PaymentResult } from "@/components/checkout/payment-result";
import { dashboardPathFor } from "@/lib/constants";
import { requireUser } from "@/lib/session";

export const metadata = { title: "Payment receipt", robots: { index: false } };

type Props = { searchParams: Promise<{ [key: string]: string | string[] | undefined }> };

export default async function PaymentSuccessPage({ searchParams }: Props) {
  const { order } = await searchParams;
  const orderId = typeof order === "string" && /^[a-f\d]{24}$/i.test(order) ? order : undefined;
  const user = await requireUser(orderId ? `/payment/success?order=${orderId}` : undefined);
  return <PaymentResult orderId={orderId} ordersPath={`${dashboardPathFor(user.role)}/orders`} />;
}
