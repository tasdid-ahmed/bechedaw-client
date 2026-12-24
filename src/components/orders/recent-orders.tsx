"use client";

import Link from "next/link";
import { formatBDT, formatDate } from "@/lib/format";
import { useApiQuery } from "@/hooks/use-api-query";
import type { ApiList, Order } from "@/types";
import { Panel } from "@/components/dashboard/panel";
import { ListingThumb } from "@/components/listings/listing-thumb";
import { StatusBadge } from "@/components/shared/status-badge";
import { TableSkeleton } from "@/components/shared/table-skeleton";

type Props = {
  endpoint: "/orders/mine" | "/seller/sales";
  /** The page with all of these orders. */
  listPath: string;
  /** The order page of the current dashboard. */
  detailsPath: string;
  emptyText: string;
};

/** The latest five orders of a buyer or a seller. */
export function RecentOrders({ endpoint, listPath, detailsPath, emptyText }: Props) {
  const { data, error } = useApiQuery<ApiList<Order>>(`${endpoint}?limit=5`);
  return (
    <Panel title="Recent orders" link={{ href: listPath, label: "All orders" }} className="mt-4">
      {!data ? (
        error ? <p className="py-6 text-sm text-muted-foreground">{error}</p> : <TableSkeleton rows={3} />
      ) : data.data.length === 0 ? (
        <p className="py-6 text-sm text-muted-foreground">{emptyText}</p>
      ) : (
        <ul className="-mx-2 divide-y">
          {data.data.map((order) => (
            <li key={order.id}>
              <Link
                href={`${detailsPath}/${order.id}`}
                className="flex items-center gap-3 rounded-lg px-2 py-3 sm:gap-4 outline-none hover:bg-muted/60 focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <ListingThumb src={order.listingSnapshot.image} />
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-2 font-medium sm:line-clamp-1">{order.listingSnapshot.title}</span>
                  <span className="block text-sm text-muted-foreground">{formatDate(order.createdAt)}</span>
                </span>
                <span className="flex shrink-0 flex-col items-end gap-1 sm:flex-row sm:items-center sm:gap-6">
                  <span className="font-semibold tabular-nums">{formatBDT(order.amount)}</span>
                  <span className="flex sm:w-24 sm:justify-end">
                    <StatusBadge status={order.status} />
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
