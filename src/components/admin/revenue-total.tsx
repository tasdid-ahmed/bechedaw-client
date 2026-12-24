"use client";

import { formatBDT } from "@/lib/format";
import { useApiQuery } from "@/hooks/use-api-query";
import type { AdminAnalytics, ApiOne } from "@/types";

/** The same figure as on the admin overview: paid orders, without refunded ones. */
export function RevenueTotal() {
  const { data, error } = useApiQuery<ApiOne<AdminAnalytics>>("/analytics/admin");
  if (error && !data) return null;
  return (
    <section className="mb-5 flex flex-wrap items-baseline gap-x-4 gap-y-1 rounded-xl border bg-card px-5 py-4" aria-label="Total revenue">
      <p className="text-sm text-muted-foreground">Total revenue</p>
      <p className="font-heading text-2xl font-bold">{data ? formatBDT(data.data.revenue) : "..."}</p>
      <p className="text-sm text-muted-foreground">Paid orders. Refunded orders are not counted.</p>
    </section>
  );
}
