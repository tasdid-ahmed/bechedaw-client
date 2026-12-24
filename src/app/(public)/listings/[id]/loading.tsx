import { Skeleton } from "@/components/ui/skeleton";

export default function ListingLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8" aria-busy="true">
      <Skeleton className="mb-6 h-5 w-52" />
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-12">
        <Skeleton className="aspect-square rounded-xl sm:aspect-4/3" />
        <div className="space-y-6">
          <Skeleton className="h-10 w-4/5" />
          <Skeleton className="h-12 w-44" />
          <Skeleton className="h-44 rounded-xl" />
          <Skeleton className="h-20 rounded-xl" />
        </div>
      </div>
    </div>
  );
}
