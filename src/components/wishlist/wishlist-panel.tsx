"use client";

import { useState } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { buildQuery } from "@/lib/query";
import { useApiQuery } from "@/hooks/use-api-query";
import type { Role } from "@/lib/constants";
import type { ApiList, ListingCardData } from "@/types";
import { ListingGrid, ListingGridSkeleton } from "@/components/listings/listing-card";
import { EmptyState } from "@/components/shared/empty-state";
import { Pager } from "@/components/shared/pager";
import { Button } from "@/components/ui/button";
import { WishlistProvider } from "@/components/wishlist/wishlist-provider";

export function WishlistPanel({ role }: { role: Role }) {
  const [page, setPage] = useState(1);
  const { data, error, reload } = useApiQuery<ApiList<ListingCardData>>(`/wishlist${buildQuery({ page, limit: 12 })}`);

  if (!data) {
    return error ? (
      <EmptyState icon={Heart} title="Could not load your wishlist" message={error} />
    ) : (
      <ListingGridSkeleton count={3} columns={3} />
    );
  }
  if (data.data.length === 0) {
    return (
      <EmptyState icon={Heart} title="Nothing saved yet" message="Tap the heart on an item to keep it here. We tell you when its price drops.">
        <Button asChild>
          <Link href="/listings">Browse listings</Link>
        </Button>
      </EmptyState>
    );
  }
  // Removing the last item of a page steps back instead of showing an empty page.
  const onRemoved = () => (data.data.length === 1 && page > 1 ? setPage(page - 1) : reload());
  return (
    <WishlistProvider role={role}>
      <ListingGrid listings={data.data} columns={3} showFeatured={false} onWishlistChange={onRemoved} />
      <Pager page={page} totalPages={data.meta.totalPages} onChange={setPage} />
    </WishlistProvider>
  );
}
