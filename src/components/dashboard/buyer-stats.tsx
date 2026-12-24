"use client";

import Link from "next/link";
import { Heart, ShoppingBag, Star, type LucideIcon } from "lucide-react";
import { useApiQuery } from "@/hooks/use-api-query";
import type { ApiList } from "@/types";
import { Skeleton } from "@/components/ui/skeleton";

function Stat({ label, icon: Icon, path, href }: { label: string; icon: LucideIcon; path: string; href: string }) {
  const { data, error } = useApiQuery<ApiList<unknown>>(`${path}?limit=1`);
  return (
    <Link
      href={href}
      className="flex items-center gap-4 rounded-xl border bg-card p-5 outline-none transition-colors hover:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-secondary text-ring">
        <Icon className="size-5" />
      </span>
      <span>
        <span className="block text-sm text-muted-foreground">{label}</span>
        <span className="block min-h-9 font-heading text-3xl font-bold">
          {data ? data.meta.total : error ? "?" : <Skeleton className="mt-1 h-7 w-10" />}
        </span>
      </span>
    </Link>
  );
}

export function BuyerStats() {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <Stat label="Orders" icon={ShoppingBag} path="/orders/mine" href="/dashboard/user/orders" />
      <Stat label="Wishlist" icon={Heart} path="/wishlist" href="/dashboard/user/wishlist" />
      <Stat label="Reviews" icon={Star} path="/reviews/mine" href="/dashboard/user/reviews" />
    </div>
  );
}
