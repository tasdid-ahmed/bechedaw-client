import type { Metadata } from "next";
import { PublicPageHeader } from "@/components/layout/public-page-header";
import { ListingBrowser } from "@/components/listings/listing-browser";
import { parseListingFilters, type SearchParams } from "@/lib/listing-filters";
import { getCategories } from "@/lib/public-api";

export const metadata: Metadata = {
  title: "Browse Listings",
  description: "Search pre-owned goods from verified sellers by category, price, condition and location.",
};

export default async function BrowsePage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const [params, categories] = await Promise.all([searchParams, getCategories()]);
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <PublicPageHeader title="Browse listings" description="Every item here was checked by our team before it went live." />
      <ListingBrowser filters={parseListingFilters(params)} categories={categories} />
    </div>
  );
}
