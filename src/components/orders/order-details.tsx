"use client";

import Link from "next/link";
import { ArrowLeft, ShoppingBag } from "lucide-react";
import { formatBDT, formatDate, formatDateTime, formatTime } from "@/lib/format";
import { orderNumber } from "@/lib/orders";
import { useApiQuery } from "@/hooks/use-api-query";
import type { Role } from "@/lib/constants";
import type { ApiOne, Order, OrderDetails as OrderDetailsData } from "@/types";
import { ListingThumb } from "@/components/listings/listing-thumb";
import { OrderActions } from "@/components/orders/order-actions";
import { OrderProgress } from "@/components/orders/order-progress";
import { ReviewStars } from "@/components/reviews/review-stars";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

function backLink(role: Role, order: Order | undefined) {
  if (role === "admin") return { href: "/dashboard/admin/orders", label: "All orders" };
  if (role === "user") return { href: "/dashboard/user/orders", label: "My orders" };
  return order?.viewer === "seller"
    ? { href: "/dashboard/seller/sales", label: "My sales" }
    : { href: "/dashboard/seller/purchases", label: "My purchases" };
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border bg-card p-5">
      <h2 className="mb-3 text-base font-semibold">{title}</h2>
      {children}
    </section>
  );
}

function Facts({ rows }: { rows: [string, React.ReactNode][] }) {
  return (
    <dl className="space-y-2 text-sm">
      {rows.map(([label, value]) => (
        <div key={label} className="flex justify-between gap-4">
          <dt className="shrink-0 text-muted-foreground">{label}</dt>
          <dd className="min-w-0 text-right font-medium break-words">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function RefundNotice({ order }: { order: Order }) {
  const request = order.refundRequest;
  if (!request) return null;
  const heading = {
    pending: "Refund requested, waiting for an admin",
    approved: "Refund approved",
    rejected: "Refund request rejected",
  }[request.status];
  return (
    <section className="rounded-xl border border-[#f2664f]/40 bg-[#ffe6e1]/50 p-5 text-sm">
      <h2 className="text-base font-semibold">{heading}</h2>
      <p className="mt-2 break-words">
        <span className="text-muted-foreground">Buyer&apos;s reason: </span>
        {request.reason}
      </p>
      {request.rejectionReason ? (
        <p className="mt-1 break-words">
          <span className="text-muted-foreground">Admin&apos;s answer: </span>
          {request.rejectionReason}
        </p>
      ) : null}
    </section>
  );
}

export function OrderDetails({ id, role }: { id: string; role: Role }) {
  const { data, error, reload } = useApiQuery<ApiOne<OrderDetailsData>>(`/orders/${encodeURIComponent(id)}`);
  const order = data?.data;
  const back = backLink(role, order);

  const people: ("buyer" | "seller")[] =
    order?.viewer === "buyer" ? ["seller"] : order?.viewer === "seller" ? ["buyer"] : ["buyer", "seller"];

  return (
    <div className="mx-auto max-w-5xl">
      <Link href={back.href} className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> {back.label}
      </Link>

      {order ? (
        <div className="space-y-5">
          <header className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="flex flex-wrap items-center gap-3 text-2xl font-bold md:text-3xl">
                Order {orderNumber(order.id)} <StatusBadge status={order.status} />
              </h1>
              <p className="mt-1 text-muted-foreground">Placed on {formatDateTime(order.createdAt)}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <OrderActions order={order} onChanged={reload} />
              {order.viewer === "buyer" && order.paymentStatus === "paid" ? (
                <Button asChild size="sm" variant="outline">
                  <Link href={`/payment/success?order=${order.id}`}>Download receipt</Link>
                </Button>
              ) : null}
            </div>
          </header>

          {order.status === "pending" && order.reservedUntil ? (
            <p className="rounded-xl border bg-card px-5 py-4 text-sm">
              <span className="font-semibold">Waiting for payment.</span> The item is reserved until{" "}
              {formatTime(order.reservedUntil)}. After that the order is cancelled.
            </p>
          ) : null}
          {order.status === "cancelled" ? (
            <p className="rounded-xl border bg-card px-5 py-4 text-sm">
              {order.cancelReason === "expired"
                ? "This order was cancelled because it was not paid in time."
                : "This order was cancelled by the buyer before payment."}
            </p>
          ) : null}
          <RefundNotice order={order} />

          <Section title="Progress">
            <OrderProgress order={order} />
          </Section>

          {order.review ? (
            <Section title={order.viewer === "buyer" ? "Your review" : "Buyer's review"}>
              <p className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                <ReviewStars rating={order.review.rating} /> {formatDate(order.review.createdAt)}
              </p>
              <p className="mt-2 break-words whitespace-pre-line">{order.review.comment}</p>
              {order.review.isRemoved ? (
                <p className="mt-2 text-sm text-muted-foreground">An admin removed this review from the marketplace.</p>
              ) : null}
            </Section>
          ) : null}

          <div className="grid gap-5 md:grid-cols-2">
            <Section title="Item">
              <div className="flex items-center gap-3">
                <ListingThumb src={order.listingSnapshot.image} />
                <div className="min-w-0">
                  <p className="line-clamp-2 font-medium">{order.listingSnapshot.title}</p>
                  <p className="text-sm text-muted-foreground">{formatBDT(order.amount)}</p>
                </div>
              </div>
            </Section>

            <Section title="Deliver to">
              <address className="text-sm leading-relaxed break-words not-italic">
                <span className="font-medium">{order.shippingAddress.fullName}</span>
                <br />
                {order.shippingAddress.address}
                <br />
                {order.shippingAddress.city}
                <br />
                {order.shippingAddress.phone}
              </address>
            </Section>

            <Section title="Payment">
              {order.payment ? (
                <Facts
                  rows={[
                    ["Status", <StatusBadge key="status" status={order.payment.status} />],
                    ["Amount", formatBDT(order.payment.amount)],
                    ["Method", "Card (Stripe)"],
                    ["Transaction", <span key="id" className="break-all">{order.payment.transactionId}</span>],
                    ...(order.payment.paidAt ? [["Paid on", formatDateTime(order.payment.paidAt)] as [string, string]] : []),
                    ...(order.payment.refundedAt
                      ? [["Refunded on", formatDateTime(order.payment.refundedAt)] as [string, string]]
                      : []),
                  ]}
                />
              ) : (
                <p className="text-sm text-muted-foreground">Nothing has been charged.</p>
              )}
            </Section>

            {people.map((person) => (
              <Section key={person} title={person === "buyer" ? "Buyer" : "Seller"}>
                <p className="text-sm font-medium">{order[person].name}</p>
                {order[person].email ? (
                  <a href={`mailto:${order[person].email}`} className="text-sm break-all underline underline-offset-4 hover:text-ring">
                    {order[person].email}
                  </a>
                ) : null}
              </Section>
            ))}
          </div>
        </div>
      ) : error ? (
        <EmptyState icon={ShoppingBag} title="Could not open this order" message={error} />
      ) : (
        <div className="space-y-5" aria-busy="true" aria-label="Loading order">
          <Skeleton className="h-14 w-72 rounded-xl" />
          <Skeleton className="h-32 rounded-xl" />
          <div className="grid gap-5 md:grid-cols-2">
            <Skeleton className="h-36 rounded-xl" />
            <Skeleton className="h-36 rounded-xl" />
          </div>
        </div>
      )}
    </div>
  );
}
