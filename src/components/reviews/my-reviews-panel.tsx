"use client";

import { useState } from "react";
import Link from "next/link";
import { Star } from "lucide-react";
import { formatDate } from "@/lib/format";
import { buildQuery } from "@/lib/query";
import { useApiQuery } from "@/hooks/use-api-query";
import type { ApiList, MyReview } from "@/types";
import { ListingThumb } from "@/components/listings/listing-thumb";
import { ReviewStars } from "@/components/reviews/review-stars";
import { EmptyState } from "@/components/shared/empty-state";
import { Pager } from "@/components/shared/pager";
import { StatusBadge } from "@/components/shared/status-badge";
import { TableSkeleton } from "@/components/shared/table-skeleton";
import { Button } from "@/components/ui/button";

export function MyReviewsPanel() {
  const [page, setPage] = useState(1);
  const { data, error } = useApiQuery<ApiList<MyReview>>(`/reviews/mine${buildQuery({ page, limit: 10 })}`);

  if (!data) {
    return error ? <EmptyState icon={Star} title="Could not load your reviews" message={error} /> : <TableSkeleton />;
  }
  if (data.data.length === 0) {
    return (
      <EmptyState
        icon={Star}
        title="No reviews yet"
        message="When an order is delivered, open it in My Orders and leave a review for the seller."
      >
        <Button asChild>
          <Link href="/dashboard/user/orders">Go to My Orders</Link>
        </Button>
      </EmptyState>
    );
  }
  return (
    <>
      <ul className="divide-y rounded-xl border bg-card">
        {data.data.map((review) => (
          <li key={review.id} className="flex gap-4 p-5">
            <ListingThumb src={review.item?.image ?? ""} />
            <div className="min-w-0 flex-1">
              <p className="font-semibold break-words">{review.item?.title}</p>
              <p className="mt-0.5 text-sm text-muted-foreground">
                Sold by {review.seller.name}, reviewed {formatDate(review.createdAt)}
              </p>
              <p className="mt-3 flex flex-wrap items-center gap-3">
                <ReviewStars rating={review.rating} />
                {review.isRemoved ? <StatusBadge status="removed" /> : null}
              </p>
              <p className="mt-1.5 break-words whitespace-pre-line">{review.comment}</p>
              {review.isRemoved ? (
                <p className="mt-2 text-sm text-muted-foreground">An admin removed this review, so only you can see it.</p>
              ) : null}
              <Link
                href={`/dashboard/user/orders/${review.orderId}`}
                className="mt-3 inline-block text-sm underline underline-offset-4 hover:text-ring"
              >
                View order
              </Link>
            </div>
          </li>
        ))}
      </ul>
      <Pager page={page} totalPages={data.meta.totalPages} onChange={setPage} />
    </>
  );
}
