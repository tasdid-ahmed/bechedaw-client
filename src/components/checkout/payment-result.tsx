"use client";

import Link from "next/link";
import { CircleAlert, CircleCheck, Clock, CreditCard, Printer, Undo2 } from "lucide-react";
import { formatBDT, formatDateTime, formatTime } from "@/lib/format";
import { orderNumber } from "@/lib/orders";
import { useApiQuery } from "@/hooks/use-api-query";
import type { ApiOne, OrderDetails } from "@/types";
import { StatusPage } from "@/components/layout/status-page";
import { OrderActions } from "@/components/orders/order-actions";
import { Button } from "@/components/ui/button";

function Receipt({ order, ordersPath }: { order: OrderDetails; ordersPath: string }) {
  const rows: [string, React.ReactNode][] = [
    ["Order", orderNumber(order.id)],
    ["Item", order.listingSnapshot.title],
    ["Sold by", order.seller.name],
    ["Paid on", order.payment?.paidAt ? formatDateTime(order.payment.paidAt) : ""],
    ["Payment method", "Card (Stripe)"],
    ["Transaction ID", <span key="id" className="break-all">{order.payment?.transactionId}</span>],
    ["Deliver to", `${order.shippingAddress.fullName}, ${order.shippingAddress.address}, ${order.shippingAddress.city}`],
  ];
  const justPaid = order.status === "confirmed";
  return (
    <div className="mx-auto max-w-xl px-4 py-12">
      <div className="text-center">
        <CircleCheck className="mx-auto size-14 text-ring" />
        <h1 className="mt-4 text-3xl font-bold">{justPaid ? "Payment successful" : "Payment receipt"}</h1>
        {justPaid ? (
          <p className="mt-2 text-muted-foreground print:hidden">
            The seller has been told to ship your item. We notify you when it is on its way.
          </p>
        ) : null}
      </div>

      <section className="mt-8 rounded-xl border bg-card" aria-label="Receipt">
        <dl className="divide-y text-sm">
          {rows.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-6 px-5 py-3">
              <dt className="shrink-0 text-muted-foreground">{label}</dt>
              <dd className="min-w-0 text-right font-medium break-words">{value}</dd>
            </div>
          ))}
          <div className="flex items-baseline justify-between gap-6 px-5 py-4">
            <dt className="font-semibold">Total paid</dt>
            <dd className="font-heading text-2xl font-bold">{formatBDT(order.amount)}</dd>
          </div>
        </dl>
      </section>

      <div className="mt-6 flex flex-wrap justify-center gap-3 print:hidden">
        <Button asChild>
          <Link href={`${ordersPath}/${order.id}`}>Track this order</Link>
        </Button>
        <Button variant="outline" onClick={() => window.print()}>
          <Printer className="size-4" /> Print or save as PDF
        </Button>
      </div>
    </div>
  );
}

/**
 * Shown after Stripe, for a paid as well as an unfinished payment. The address of the page proves nothing,
 * so what the buyer sees depends only on the order that the server returns.
 */
export function PaymentResult({ orderId, unconfirmed, ordersPath }: { orderId?: string; unconfirmed?: boolean; ordersPath: string }) {
  const { data, error, reload } = useApiQuery<ApiOne<OrderDetails>>(orderId ? `/orders/${orderId}` : null);
  const order = data?.data;
  const browse = (
    <Button asChild variant="outline">
      <Link href="/listings">Browse listings</Link>
    </Button>
  );
  const dashboard = (
    <Button asChild variant="outline">
      <Link href={ordersPath.replace(/\/orders$/, "")}>Go to dashboard</Link>
    </Button>
  );

  if (!orderId || error) {
    return (
      <StatusPage
        as="div"
        icon={CircleAlert}
        title={unconfirmed ? "We could not confirm your payment yet" : "We could not open this payment"}
        message={
          unconfirmed
            ? "If your card was charged, your order updates by itself within a few minutes. You do not need to pay again."
            : (error ?? "The link is incomplete. Your orders are in your dashboard.")
        }
      >
        {dashboard}
        {browse}
      </StatusPage>
    );
  }
  if (!order) return <StatusPage as="div" icon={CreditCard} title="Checking your payment" message="This takes a moment." />;

  if (order.paymentStatus === "paid" && order.viewer === "buyer") return <Receipt order={order} ordersPath={ordersPath} />;

  if (order.status === "pending") {
    return (
      <StatusPage
        as="div"
        icon={Clock}
        title="Your order is not paid yet"
        message={`Nothing was charged. "${order.listingSnapshot.title}" stays reserved for you${
          order.reservedUntil ? ` until ${formatTime(order.reservedUntil)}` : ""
        }.`}
      >
        <OrderActions order={order} onChanged={reload} />
      </StatusPage>
    );
  }

  const refunded = order.payment?.status === "refunded";
  return (
    <StatusPage
      as="div"
      icon={refunded ? Undo2 : CircleAlert}
      title={refunded ? "Your payment was returned" : "This order is closed"}
      message={
        refunded
          ? `${formatBDT(order.amount)} goes back to your card in full. Banks usually need 5 to 10 days to show it.`
          : "Nothing was charged. If the item is still for sale, you can order it again."
      }
    >
      <Button asChild>
        <Link href={`/listings/${order.listingId}`} prefetch={false}>
          View the item
        </Link>
      </Button>
      {browse}
    </StatusPage>
  );
}
