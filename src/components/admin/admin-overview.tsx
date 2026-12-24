"use client";

import Link from "next/link";
import { Package, ShoppingBag, Store, Users } from "lucide-react";
import { formatBDT } from "@/lib/format";
import { useApiQuery } from "@/hooks/use-api-query";
import type { AdminAnalytics, ApiOne } from "@/types";
import { TopSellers } from "@/components/admin/top-sellers";
import { ListingBreakdown } from "@/components/charts/listing-breakdown";
import { MonthlyPanel } from "@/components/charts/monthly-panel";
import { PopularCategories } from "@/components/charts/popular-categories";
import { OverviewPending } from "@/components/dashboard/overview-pending";
import { StatCard } from "@/components/dashboard/stat-card";

export function AdminOverview() {
  const { data, error, reload } = useApiQuery<ApiOne<AdminAnalytics>>("/analytics/admin");
  if (!data) return <OverviewPending cards={4} error={error} onRetry={reload} />;
  const { users, sellers, listings, orders, revenue, pendingApplications, monthly, categories, topSellers } = data.data;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Users" value={users.total} note={`${users.buyers} buyers`} icon={Users} href="/dashboard/admin/users" />
        <StatCard
          label="Sellers"
          value={sellers.total}
          note={`${sellers.approved} approved, ${sellers.pending} pending`}
          icon={Store}
          href="/dashboard/admin/sellers"
        />
        <StatCard
          label="Listings"
          value={listings.total}
          note={`${listings.approved} active, ${listings.pending} pending, ${listings.sold} sold`}
          icon={Package}
          href="/dashboard/admin/listings"
        />
        <StatCard
          label="Orders"
          value={orders}
          note={`${monthly.at(-1)?.orders ?? 0} this month`}
          icon={ShoppingBag}
          href="/dashboard/admin/orders"
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <MonthlyPanel
          tone="ink"
          title="Total revenue"
          figure={formatBDT(revenue)}
          note="Refunded orders are not counted."
          data={monthly}
          series={[{ key: "revenue", label: "Revenue", color: "var(--accent)" }]}
          format={formatBDT}
          emptyText="No sales in the last six months. Paid orders show up here."
        />
        <MonthlyPanel
          title="New listings and orders"
          note="By month"
          data={monthly}
          series={[
            { key: "listings", label: "Listings", color: "var(--chart-1)" },
            { key: "orders", label: "Orders", color: "var(--chart-2)" },
          ]}
          emptyText="No listings or orders in the last six months."
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
        <ListingBreakdown totals={listings} href="/dashboard/admin/listings" />
        <PopularCategories categories={categories} />
        <MonthlyPanel
          className="lg:col-span-2 xl:col-span-1"
          title="Seller applications"
          note={
            pendingApplications > 0 ? (
              <Link href="/dashboard/admin/sellers" className="text-foreground underline underline-offset-4 hover:text-ring">
                {pendingApplications} waiting for a decision
              </Link>
            ) : (
              "None waiting for a decision"
            )
          }
          data={monthly}
          series={[
            { key: "approved", label: "Approved", color: "var(--chart-3)" },
            { key: "rejected", label: "Rejected", color: "var(--chart-5)" },
          ]}
          emptyText="No applications decided in the last six months."
        />
      </div>

      <TopSellers sellers={topSellers} />
    </div>
  );
}
