"use client";

import { useState } from "react";
import { formatDate } from "@/lib/format";
import { useApiQuery } from "@/hooks/use-api-query";
import type { SellerReviewList } from "@/types";
import { ReviewStars } from "@/components/reviews/review-stars";
import { Pager } from "@/components/shared/pager";
import { UserAvatar } from "@/components/layout/user-avatar";

/** The first page comes with the listing page. Older reviews are loaded when the reader asks for them. */
export function SellerReviews({ sellerId, first }: { sellerId: string; first: SellerReviewList }) {
  const [page, setPage] = useState(1);
  const older = useApiQuery<SellerReviewList>(page > 1 ? `/sellers/${sellerId}/reviews?page=${page}` : null, { auth: false });
  const { data } = page > 1 && older.data ? older.data : first;

  return (
    <div aria-busy={older.loading}>
      <ul className="divide-y">
        {data.map((review) => (
          <li key={review.id} className="flex gap-4 py-5 first:pt-0">
            <UserAvatar name={review.reviewer.name} image={review.reviewer.image} className="mt-0.5" />
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="font-semibold">{review.reviewer.name}</span>
                <ReviewStars rating={review.rating} />
              </p>
              <p className="mt-0.5 text-sm text-muted-foreground">
                Bought {review.item?.title ?? "an item"}, reviewed {formatDate(review.createdAt)}
              </p>
              <p className="mt-2 break-words whitespace-pre-line">{review.comment}</p>
            </div>
          </li>
        ))}
      </ul>
      {older.error ? <p className="text-sm text-destructive">{older.error}</p> : null}
      <Pager page={page} totalPages={first.meta.totalPages} onChange={setPage} />
    </div>
  );
}
