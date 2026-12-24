"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, ShoppingBag, X } from "lucide-react";
import { formatBDT, formatDate, formatTime } from "@/lib/format";
import { orderNumber } from "@/lib/orders";
import { buildQuery } from "@/lib/query";
import { useApiQuery } from "@/hooks/use-api-query";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import type { ApiList, ApiOne, ManagedUser, Order, OrderViewer } from "@/types";
import { ListingThumb } from "@/components/listings/listing-thumb";
import { OrderActions } from "@/components/orders/order-actions";
import { EmptyState } from "@/components/shared/empty-state";
import { Pager } from "@/components/shared/pager";
import { StatusBadge } from "@/components/shared/status-badge";
import { TableSkeleton } from "@/components/shared/table-skeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const PAGE_SIZE = 10;
const selectClass = "h-9 rounded-md border bg-card px-3 text-sm";

const views: Record<
  OrderViewer,
  { endpoint: string; search: string; statuses: string[]; people: ("buyer" | "seller")[]; emptyTitle: string; emptyText: string }
> = {
  buyer: {
    endpoint: "/orders/mine",
    search: "Search by item or order number",
    statuses: ["pending", "confirmed", "shipped", "delivered", "cancelled", "refunded"],
    people: ["seller"],
    emptyTitle: "You have not bought anything yet",
    emptyText: "Find something you like and press Buy now. Your order shows up here.",
  },
  seller: {
    endpoint: "/seller/sales",
    search: "Search by item or order number",
    statuses: ["confirmed", "shipped", "delivered", "refunded"],
    people: ["buyer"],
    emptyTitle: "No sales yet",
    emptyText: "Paid orders for your listings show up here, with the delivery address.",
  },
  admin: {
    endpoint: "/admin/orders",
    search: "Order number, item, name or email",
    statuses: ["pending", "confirmed", "shipped", "delivered", "cancelled", "refunded"],
    people: ["buyer", "seller"],
    emptyTitle: "No orders yet",
    emptyText: "Every order on the marketplace shows up here.",
  },
};

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const noFilters = { status: "", paymentStatus: "", refund: "", from: "", to: "" };

/** An admin can narrow the list to what one person sold or bought. */
export type OrdersOf = { as: "seller" | "buyer"; id: string };

function OrdersOfBanner({ as, id }: OrdersOf) {
  const person = useApiQuery<ApiOne<ManagedUser>>(`/admin/users/${id}`).data?.data;
  return (
    <div className="mb-4 flex flex-wrap items-center gap-2 rounded-xl border bg-secondary px-4 py-2.5 text-sm">
      <span>
        {as === "seller" ? "Showing sales of " : "Showing purchases of "}
        <span className="font-semibold">{(as === "seller" && person?.businessName) || person?.name || `this ${as}`}</span>
      </span>
      <Button asChild size="sm" variant="ghost" className="ml-auto">
        <Link href="/dashboard/admin/orders">
          <X className="size-4" /> Show all orders
        </Link>
      </Button>
    </div>
  );
}

/** One order table for buyers, sellers and admins. `detailsPath` is the order page of the current dashboard. */
export function OrdersPanel({ view, detailsPath, of }: { view: OrderViewer; detailsPath: string; of?: OrdersOf }) {
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState(noFilters);
  const [page, setPage] = useState(1);
  const q = useDebouncedValue(search.trim());
  const { endpoint, statuses, people, ...text } = views[view];

  const { data, loading, error, reload } = useApiQuery<ApiList<Order>>(
    `${endpoint}${buildQuery({ q, ...filters, ...(of ? { [of.as]: of.id } : {}), page, limit: PAGE_SIZE })}`,
  );
  const rows = data?.data ?? [];
  const filtered = q !== "" || Object.values(filters).some(Boolean);

  const setFilter = (name: keyof typeof noFilters) => (event: { target: { value: string } }) => {
    setFilters((current) => ({ ...current, [name]: event.target.value }));
    setPage(1);
  };

  return (
    <div>
      {of ? <OrdersOfBanner {...of} /> : null}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder={text.search}
            className="pl-9"
            aria-label="Search orders"
          />
        </div>
        <select value={filters.status} onChange={setFilter("status")} className={selectClass} aria-label="Filter by status">
          <option value="">All statuses</option>
          {statuses.map((status) => (
            <option key={status} value={status}>
              {capitalize(status)}
            </option>
          ))}
        </select>
        {view === "admin" ? (
          <>
            <select
              value={filters.paymentStatus}
              onChange={setFilter("paymentStatus")}
              className={selectClass}
              aria-label="Filter by payment"
            >
              <option value="">All payments</option>
              <option value="unpaid">Unpaid</option>
              <option value="paid">Paid</option>
              <option value="refunded">Refunded</option>
            </select>
            <select value={filters.refund} onChange={setFilter("refund")} className={selectClass} aria-label="Filter by refund request">
              <option value="">Any refund state</option>
              <option value="pending">Refund requested</option>
            </select>
            <label className="flex items-center gap-2 text-sm text-muted-foreground">
              From
              <input type="date" value={filters.from} max={filters.to || undefined} onChange={setFilter("from")} className={selectClass} />
            </label>
            <label className="flex items-center gap-2 text-sm text-muted-foreground">
              To
              <input type="date" value={filters.to} min={filters.from || undefined} onChange={setFilter("to")} className={selectClass} />
            </label>
          </>
        ) : null}
        {filtered ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSearch("");
              setFilters(noFilters);
              setPage(1);
            }}
          >
            Clear
          </Button>
        ) : null}
      </div>

      {loading && !data ? (
        <TableSkeleton />
      ) : error && !data ? (
        <EmptyState icon={ShoppingBag} title="Could not load the orders" message={error} />
      ) : rows.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title={filtered ? "No orders found" : text.emptyTitle}
          message={filtered ? "Try a different search or filter." : text.emptyText}
        />
      ) : (
        <div className="rounded-xl border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Item</TableHead>
                {people.map((person) => (
                  <TableHead key={person}>{capitalize(person)}</TableHead>
                ))}
                <TableHead>Payment</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Ordered</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((order) => (
                <TableRow key={order.id}>
                  <TableCell className="min-w-52 max-w-xs whitespace-normal">
                    <div className="flex items-center gap-3">
                      <ListingThumb src={order.listingSnapshot.image} />
                      <div className="min-w-0">
                        <p className="line-clamp-2 font-medium">{order.listingSnapshot.title}</p>
                        <p className="text-xs text-muted-foreground">{orderNumber(order.id)}</p>
                      </div>
                    </div>
                  </TableCell>
                  {people.map((person) => (
                    <TableCell key={person} className={view === "admin" ? "max-w-40" : "max-w-52"}>
                      <p className="truncate font-medium">{order[person].name}</p>
                      {view === "admin" ? <p className="truncate text-xs text-muted-foreground">{order[person].email}</p> : null}
                      {view === "seller" ? <p className="text-xs text-muted-foreground">{order.shippingAddress.phone}</p> : null}
                    </TableCell>
                  ))}
                  <TableCell className="whitespace-nowrap">
                    <p className="font-medium">{formatBDT(order.amount)}</p>
                    <p className="text-xs text-muted-foreground">{capitalize(order.paymentStatus)}</p>
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={order.status} />
                    <p className="mt-1 text-xs whitespace-nowrap text-muted-foreground">
                      {order.refundRequest?.status === "pending" ? (
                        <span className="font-medium text-[#a33a29]">Refund requested</span>
                      ) : order.status === "pending" && order.reservedUntil ? (
                        `Pay before ${formatTime(order.reservedUntil)}`
                      ) : null}
                    </p>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">{formatDate(order.createdAt)}</TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-2">
                      <OrderActions order={order} onChanged={reload} compact />
                      <Button asChild size="sm" variant="outline">
                        <Link href={`${detailsPath}/${order.id}`}>Details</Link>
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Pager page={page} totalPages={data?.meta.totalPages ?? 1} onChange={setPage} />
    </div>
  );
}
