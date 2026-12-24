"use client";

import { Package } from "lucide-react";
import { useApiQuery } from "@/hooks/use-api-query";
import type { ApiOne, Category, ManagedListing } from "@/types";
import { ListingForm } from "@/components/listings/listing-form";
import { EmptyState } from "@/components/shared/empty-state";
import { Skeleton } from "@/components/ui/skeleton";

/** Loads what the form needs first, so every field starts with its saved value. */
export function ListingEditor({ listingId }: { listingId?: string }) {
  const categories = useApiQuery<ApiOne<Category[]>>("/categories");
  const saved = useApiQuery<ApiOne<ManagedListing>>(listingId ? `/seller/listings/${listingId}` : null);
  const listing = saved.data?.data;

  const error = categories.error ?? saved.error;
  if (error) return <EmptyState icon={Package} title="Could not open the form" message={error} />;
  if (!categories.data || (listingId && !listing)) {
    return <Skeleton className="h-[36rem] max-w-3xl rounded-xl" aria-busy="true" />;
  }
  if (listing?.status === "sold") {
    return <EmptyState icon={Package} title="This item is sold" message="Sold listings can no longer be edited." />;
  }

  return (
    <div className="space-y-4">
      {listing?.status === "rejected" ? (
        <div className="max-w-3xl space-y-1 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm">
          <p>
            <span className="font-semibold">Rejected:</span> {listing.rejectionReason ?? "No reason was given."}
          </p>
          <p className="text-muted-foreground">Fix this, then save to send it for approval again.</p>
        </div>
      ) : null}
      {listing?.status === "approved" ? (
        <p className="max-w-3xl rounded-xl border bg-secondary px-4 py-3 text-sm">
          This listing is live. Saving changes hides it until an admin approves it again.
        </p>
      ) : null}
      <ListingForm key={listing?.id} categories={categories.data.data} listing={listing} />
    </div>
  );
}
