import { ListingGridSkeleton } from "@/components/listings/listing-card";
import { Skeleton } from "@/components/ui/skeleton";

export default function PublicLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <Skeleton className="h-10 w-64" />
      <Skeleton className="mb-8 mt-3 h-5 w-80 max-w-full" />
      <ListingGridSkeleton />
    </div>
  );
}
