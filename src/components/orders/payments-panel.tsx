"use client";

import { useState } from "react";
import Link from "next/link";
import { CreditCard, Search } from "lucide-react";
import { formatBDT, formatDateTime } from "@/lib/format";
import { orderNumber } from "@/lib/orders";
import { buildQuery } from "@/lib/query";
import { useApiQuery } from "@/hooks/use-api-query";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import type { ApiList, OrderViewer, PaymentRow } from "@/types";
import { EmptyState } from "@/components/shared/empty-state";
import { Pager } from "@/components/shared/pager";
import { StatusBadge } from "@/components/shared/status-badge";
import { TableSkeleton } from "@/components/shared/table-skeleton";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const PAGE_SIZE = 10;

const views: Record<OrderViewer, { endpoint: string; statuses: [string, string][]; emptyText: string }> = {
  buyer: {
    endpoint: "/payments/mine",
    statuses: [["paid", "Paid"], ["refunded", "Refunded"]],
    emptyText: "Payments for the items you buy show up here.",
  },
  seller: {
    endpoint: "/seller/payments",
    statuses: [["paid", "Paid"], ["refunded", "Refunded"]],
    emptyText: "Payments for the items you sell show up here.",
  },
  admin: {
    endpoint: "/admin/transactions",
    statuses: [["pending", "Pending"], ["paid", "Paid"], ["failed", "Failed"], ["refunded", "Refunded"]],
    emptyText: "Every payment on the marketplace shows up here.",
  },
};

/** One payment table for buyers, sellers and admins. `detailsPath` is the order page of the current dashboard. */
export function PaymentsPanel({ view, detailsPath }: { view: OrderViewer; detailsPath: string }) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const q = useDebouncedValue(search.trim());
  const { endpoint, statuses, emptyText } = views[view];

  const { data, loading, error } = useApiQuery<ApiList<PaymentRow>>(
    `${endpoint}${buildQuery({ q, status, page, limit: PAGE_SIZE })}`,
  );
  const rows = data?.data ?? [];
  const filtered = q !== "" || status !== "";
  const people: ("buyer" | "seller")[] = view === "admin" ? ["buyer", "seller"] : [];

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Search by transaction ID"
            className="pl-9"
            aria-label="Search payments"
          />
        </div>
        <select
          value={status}
          onChange={(event) => {
            setStatus(event.target.value);
            setPage(1);
          }}
          className="h-9 rounded-md border bg-card px-3 text-sm"
          aria-label="Filter by status"
        >
          <option value="">All statuses</option>
          {statuses.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>

      {loading && !data ? (
        <TableSkeleton />
      ) : error && !data ? (
        <EmptyState icon={CreditCard} title="Could not load the payments" message={error} />
      ) : rows.length === 0 ? (
        <EmptyState
          icon={CreditCard}
          title={filtered ? "No payments found" : "No payments yet"}
          message={filtered ? "Try a different search or status." : emptyText}
        />
      ) : (
        <div className="rounded-xl border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Transaction</TableHead>
                <TableHead>Order</TableHead>
                {people.map((person) => (
                  <TableHead key={person} className="capitalize">
                    {person}
                  </TableHead>
                ))}
                <TableHead>Amount</TableHead>
                <TableHead>Method</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((payment) => (
                <TableRow key={payment.id}>
                  <TableCell className="min-w-32 max-w-44 text-xs break-all whitespace-normal">{payment.transactionId}</TableCell>
                  <TableCell className="min-w-36 max-w-64 whitespace-normal">
                    <p className="line-clamp-1 font-medium">{payment.listingTitle}</p>
                    <Link
                      href={`${detailsPath}/${payment.orderId}`}
                      className="text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground"
                    >
                      {orderNumber(payment.orderId)}
                    </Link>
                  </TableCell>
                  {people.map((person) => (
                    <TableCell key={person} className="max-w-40">
                      <p className="truncate font-medium">{payment[person]?.name ?? "Deleted user"}</p>
                      <p className="truncate text-xs text-muted-foreground">{payment[person]?.email}</p>
                    </TableCell>
                  ))}
                  <TableCell className="whitespace-nowrap font-medium">{formatBDT(payment.amount)}</TableCell>
                  <TableCell className="capitalize">{payment.method}</TableCell>
                  <TableCell>
                    <StatusBadge status={payment.status} />
                  </TableCell>
                  <TableCell className="min-w-24 whitespace-normal">{formatDateTime(payment.paidAt ?? payment.createdAt)}</TableCell>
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
