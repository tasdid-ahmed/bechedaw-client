import { cache } from "react";
import type { ApiList, ApiOne, Category, ListingCardData, ListingDetails, PublicReview, SellerReviewList } from "@/types";
import { filtersToQuery, type ListingFilters } from "./listing-filters";

const API_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "");

/**
 * Public data for server components. Never cached, so approved, sold and removed listings show up at once.
 * Returns null when the item does not exist.
 */
async function publicGet<T>(path: string): Promise<T | null> {
  const response = await fetch(`${API_URL}/api${path}`, { cache: "no-store" });
  if (response.status === 404 || response.status === 400) return null;
  if (!response.ok) throw new Error(`API request failed with ${response.status}: ${path}`);
  return response.json() as Promise<T>;
}

export const getCategories = cache(async () => (await publicGet<ApiOne<Category[]>>("/categories"))?.data ?? []);

export const getCategory = cache(
  async (slug: string) => (await publicGet<ApiOne<Category>>(`/categories/${encodeURIComponent(slug)}`))?.data ?? null,
);

export const getFeaturedListings = cache(
  async () => (await publicGet<ApiOne<ListingCardData[]>>("/listings/featured"))?.data ?? [],
);

export async function searchListings(filters: ListingFilters) {
  const result = await publicGet<ApiList<ListingCardData>>(`/listings${filtersToQuery(filters)}`);
  if (!result) throw new Error("Listing search failed");
  return result;
}

/** The API counts a view on every call. `cache` keeps it at one per visit when metadata and page both need it. */
export const getListing = cache(
  async (id: string) => (await publicGet<ApiOne<ListingDetails>>(`/listings/${encodeURIComponent(id)}`))?.data ?? null,
);

/** The same listing, without counting a view: opening the checkout is not another visit. */
export async function getListingForCheckout(id: string) {
  return (await publicGet<ApiOne<ListingDetails>>(`/listings/${encodeURIComponent(id)}?count=false`))?.data ?? null;
}

export const getSellerReviews = (sellerId: string) => publicGet<SellerReviewList>(`/sellers/${encodeURIComponent(sellerId)}/reviews`);

export const getTestimonials = async () => (await publicGet<ApiOne<PublicReview[]>>("/reviews/testimonials"))?.data ?? [];
