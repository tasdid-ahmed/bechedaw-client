"use client";

import { useApiQuery } from "@/hooks/use-api-query";
import type { ApiList, MyReview } from "@/types";
import { Panel } from "@/components/dashboard/panel";
import { ReviewStars } from "@/components/reviews/review-stars";
import { TableSkeleton } from "@/components/shared/table-skeleton";

/** The last three reviews this buyer wrote. */
export function RecentReviews() {
  const { data, error } = useApiQuery<ApiList<MyReview>>("/reviews/mine?limit=3");
  return (
    <Panel title="Recent reviews" link={{ href: "/dashboard/user/reviews", label: "All reviews" }}>
      {!data ? (
        error ? <p className="py-6 text-sm text-muted-foreground">{error}</p> : <TableSkeleton rows={3} />
      ) : data.data.length === 0 ? (
        <p className="py-6 text-sm text-muted-foreground">You can review the seller once an order is delivered.</p>
      ) : (
        <ul className="divide-y">
          {data.data.map((review) => (
            <li key={review.id} className="py-3 first:pt-0 last:pb-0">
              <ReviewStars rating={review.rating} />
              <p className="mt-1 line-clamp-2 text-sm break-words">{review.comment}</p>
              <p className="mt-1 truncate text-sm text-muted-foreground">{review.item?.title}</p>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
