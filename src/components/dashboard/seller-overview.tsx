"use client";

import { Package, ShoppingBag, Truck } from "lucide-react";
import { formatBDT } from "@/lib/format";
import { useApiQuery } from "@/hooks/use-api-query";
import type { ApiOne, SellerAnalytics } from "@/types";
import { ListingBreakdown } from "@/components/charts/listing-breakdown";
import { MonthlyPanel } from "@/components/charts/monthly-panel";
import { OverviewPending } from "@/components/dashboard/overview-pending";
import { StatCard } from "@/components/dashboard/stat-card";

export function SellerOverview() {
  const { data, error, reload } = useApiQuery<ApiOne<SellerAnalytics>>("/analytics/seller");
  if (!data) return <OverviewPending cards={3} error={error} onRetry={reload} />;
  const { listings, orders, pendingShipments, revenue, monthly } = data.data;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Listings"
          value={listings.total}
          note={`${listings.approved} active, ${listings.pending} pending, ${listings.sold} sold`}
          icon={Package}
          href="/dashboard/seller/listings"
        />
        <StatCard label="Orders received" value={orders} icon={ShoppingBag} href="/dashboard/seller/sales" />
        <StatCard
          label="Pending shipments"
          value={pendingShipments}
          note={pendingShipments > 0 ? "Paid and waiting for you to send" : "Nothing to send"}
          icon={Truck}
          href="/dashboard/seller/sales"
          attention={pendingShipments > 0}
        />
      </div>
      <div className="grid gap-4 xl:grid-cols-3">
        <MonthlyPanel
          tone="ink"
          className="xl:col-span-2"
          title="Sales revenue"
          figure={formatBDT(revenue)}
          note="Refunded orders are not counted."
          data={monthly}
          series={[{ key: "revenue", label: "Revenue", color: "var(--accent)" }]}
          format={formatBDT}
          emptyText="No sales in the last six months. Paid orders show up here."
        />
        <ListingBreakdown totals={listings} href="/dashboard/seller/listings" />
      </div>
    </div>
  );
}
