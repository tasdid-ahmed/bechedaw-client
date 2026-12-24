import { Suspense } from "react";
import { redirect } from "next/navigation";
import { PackageSearch } from "lucide-react";
import { filtersToQuery, listingsHref, type ListingFilters } from "@/lib/listing-filters";
import { searchListings } from "@/lib/public-api";
import type { Category } from "@/types";
import { listingCountText } from "@/components/categories/category-card";
import { ListingGrid, ListingGridSkeleton } from "@/components/listings/listing-card";
import { ListingFiltersLayout } from "@/components/listings/listing-filters";
import { PageLinks } from "@/components/listings/page-links";
import { EmptyState } from "@/components/shared/empty-state";

async function Results({ filters, fixedCategory }: { filters: ListingFilters; fixedCategory: boolean }) {
  const { data, meta } = await searchListings(filters);
  const hrefFor = (page: number) => listingsHref({ ...filters, page }, fixedCategory);

  // An old link to a page that no longer exists goes to the last one.
  if (data.length === 0 && meta.total > 0) redirect(hrefFor(meta.totalPages));
  if (data.length === 0) {
    return (
      <EmptyState
        icon={PackageSearch}
        title="No listings match"
        message="Remove a filter, widen the price range, or try a shorter search word."
      />
    );
  }

  return (
    <>
      <p className="mb-4 text-sm text-muted-foreground" role="status">
        {listingCountText(meta.total)}
        {meta.totalPages > 1 ? `, page ${meta.page} of ${meta.totalPages}` : null}
      </p>
      <ListingGrid listings={data} columns={3} />
      <PageLinks page={meta.page} totalPages={meta.totalPages} hrefFor={hrefFor} />
    </>
  );
}

/** Used by Browse and by every category page, where the category is fixed. */
export function ListingBrowser({
  filters,
  categories,
  fixedCategory = false,
}: {
  filters: ListingFilters;
  categories: Category[];
  fixedCategory?: boolean;
}) {
  return (
    <ListingFiltersLayout filters={filters} categories={categories} fixedCategory={fixedCategory}>
      {/* The key brings the skeleton back for every new search. */}
      <Suspense key={filtersToQuery(filters)} fallback={<ListingGridSkeleton count={6} columns={3} />}>
        <Results filters={filters} fixedCategory={fixedCategory} />
      </Suspense>
    </ListingFiltersLayout>
  );
}
