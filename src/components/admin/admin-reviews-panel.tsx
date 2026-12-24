"use client";

import { useState } from "react";
import { Search, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { buildQuery } from "@/lib/query";
import { useApiQuery } from "@/hooks/use-api-query";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import type { AdminReview, ApiList } from "@/types";
import { ReviewStars } from "@/components/reviews/review-stars";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { Pager } from "@/components/shared/pager";
import { StatusBadge } from "@/components/shared/status-badge";
import { TableSkeleton } from "@/components/shared/table-skeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const selectClass = "h-9 rounded-md border bg-card px-3 text-sm";

export function AdminReviewsPanel() {
  const [search, setSearch] = useState("");
  const [rating, setRating] = useState("");
  const [status, setStatus] = useState("visible");
  const [page, setPage] = useState(1);
  const [removing, setRemoving] = useState<AdminReview | null>(null);
  const [busy, setBusy] = useState(false);
  const q = useDebouncedValue(search.trim());

  const { data, error, reload } = useApiQuery<ApiList<AdminReview>>(
    `/admin/reviews${buildQuery({ q, rating, status, page, limit: 10 })}`,
  );
  const rows = data?.data ?? [];

  async function remove() {
    if (!removing) return;
    setBusy(true);
    try {
      await apiFetch(`/admin/reviews/${removing.id}`, { method: "DELETE" });
      toast.success("Review removed");
      setRemoving(null);
      // The last row of a page has just left the list, so step back instead of showing an empty page.
      if (rows.length === 1 && page > 1) setPage(page - 1);
      else reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not remove the review");
    } finally {
      setBusy(false);
    }
  }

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
            placeholder="Comment, item, buyer or seller"
            className="pl-9"
            aria-label="Search reviews"
          />
        </div>
        <select
          value={rating}
          onChange={(event) => {
            setRating(event.target.value);
            setPage(1);
          }}
          className={selectClass}
          aria-label="Filter by rating"
        >
          <option value="">Any rating</option>
          {[5, 4, 3, 2, 1].map((stars) => (
            <option key={stars} value={stars}>
              {stars} {stars === 1 ? "star" : "stars"}
            </option>
          ))}
        </select>
        <select
          value={status}
          onChange={(event) => {
            setStatus(event.target.value);
            setPage(1);
          }}
          className={selectClass}
          aria-label="Filter by status"
        >
          <option value="visible">Published</option>
          <option value="removed">Removed</option>
          <option value="">All reviews</option>
        </select>
      </div>

      {!data ? (
        error ? <EmptyState icon={Star} title="Could not load reviews" message={error} /> : <TableSkeleton />
      ) : rows.length === 0 ? (
        <EmptyState
          icon={Star}
          title="No reviews found"
          message={q || rating || status !== "visible" ? "Try a different search or filter." : "Buyers can leave a review once their order is delivered."}
        />
      ) : (
        <div className="rounded-xl border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Review</TableHead>
                <TableHead>Buyer</TableHead>
                <TableHead>Seller</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((review) => (
                <TableRow key={review.id} className="align-top">
                  <TableCell className="min-w-72 max-w-md whitespace-normal">
                    <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <ReviewStars rating={review.rating} />
                      <span className="font-medium break-words">{review.item?.title}</span>
                      {review.isRemoved ? <StatusBadge status="removed" /> : null}
                    </p>
                    <p className="mt-1.5 break-words whitespace-pre-line text-muted-foreground">{review.comment}</p>
                  </TableCell>
                  <TableCell>
                    <p className="font-medium">{review.reviewer.name}</p>
                    <p className="text-xs text-muted-foreground">{review.reviewer.email}</p>
                  </TableCell>
                  <TableCell className="font-medium">{review.seller.name}</TableCell>
                  <TableCell className="whitespace-nowrap">{formatDate(review.createdAt)}</TableCell>
                  <TableCell className="text-right">
                    {review.isRemoved ? null : (
                      <Button size="sm" variant="outline" className="text-destructive hover:text-destructive" onClick={() => setRemoving(review)}>
                        <Trash2 className="size-4" /> Remove
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Pager page={page} totalPages={data?.meta.totalPages ?? 1} onChange={setPage} />

      <ConfirmDialog
        open={removing !== null}
        onOpenChange={(open) => !open && setRemoving(null)}
        title="Remove this review?"
        description={
          removing
            ? `The review by ${removing.reviewer.name} disappears from the marketplace and no longer counts in the seller's rating. The buyer is told and cannot post it again. This cannot be undone.`
            : ""
        }
        confirmLabel="Remove review"
        cancelLabel="Keep review"
        destructive
        loading={busy}
        onConfirm={remove}
      />
    </div>
  );
}
