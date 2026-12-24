"use client";

import { Heart, ShoppingBag, Star } from "lucide-react";
import { formatBDT } from "@/lib/format";
import { useApiQuery } from "@/hooks/use-api-query";
import type { ApiOne, BuyerAnalytics } from "@/types";
import { MonthlyPanel } from "@/components/charts/monthly-panel";
import { OverviewPending } from "@/components/dashboard/overview-pending";
import { StatCard } from "@/components/dashboard/stat-card";
import { RecentReviews } from "@/components/reviews/recent-reviews";

export function BuyerOverview() {
  const { data, error, reload } = useApiQuery<ApiOne<BuyerAnalytics>>("/analytics/user");
  if (!data) return <OverviewPending cards={3} error={error} onRetry={reload} />;
  const { orders, wishlist, reviews, spent, monthly } = data.data;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Orders placed" value={orders} icon={ShoppingBag} href="/dashboard/user/orders" />
        <StatCard label="Wishlist" value={wishlist} icon={Heart} href="/dashboard/user/wishlist" />
        <StatCard label="Reviews" value={reviews} icon={Star} href="/dashboard/user/reviews" />
      </div>
      <div className="grid gap-4 xl:grid-cols-3">
        <MonthlyPanel
          tone="ink"
          className="xl:col-span-2"
          title="Total spent"
          figure={formatBDT(spent)}
          note="Refunded orders are not counted."
          data={monthly}
          series={[{ key: "spent", label: "Spent", color: "var(--accent)" }]}
          format={formatBDT}
          emptyText="No purchases in the last six months. Paid orders show up here."
        />
        <RecentReviews />
      </div>
    </div>
  );
}
