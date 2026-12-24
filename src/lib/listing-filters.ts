import { LISTING_CONDITIONS, type ListingCondition } from "./constants";
import { buildQuery } from "./query";

export const LISTING_SORTS = {
  newest: "Newest first",
  popular: "Most viewed",
  "price-asc": "Price: low to high",
  "price-desc": "Price: high to low",
} as const;
export type ListingSort = keyof typeof LISTING_SORTS;

export type ListingFilters = {
  q: string;
  category: string;
  conditions: ListingCondition[];
  minPrice: string;
  maxPrice: string;
  location: string;
  sort: ListingSort;
  page: number;
};

export type SearchParams = { [key: string]: string | string[] | undefined };

/** Reads the filters from the address bar. Anything malformed is treated as "not set". */
export function parseListingFilters(params: SearchParams): ListingFilters {
  const text = (key: string) => {
    const value = params[key];
    return typeof value === "string" ? value.trim().slice(0, 60) : "";
  };
  const digits = (key: string) => (/^\d{1,9}$/.test(text(key)) ? text(key) : "");
  const wanted = text("condition").split(",");
  const sort = text("sort");
  return {
    q: text("q"),
    category: text("category"),
    conditions: LISTING_CONDITIONS.filter((condition) => wanted.includes(condition)),
    minPrice: digits("minPrice"),
    maxPrice: digits("maxPrice"),
    location: text("location"),
    sort: Object.hasOwn(LISTING_SORTS, sort) ? (sort as ListingSort) : "newest",
    page: Math.max(1, Number(digits("page")) || 1),
  };
}

/** The same names work in the page address and in the API request. */
export function filtersToQuery({ conditions, sort, page, ...rest }: ListingFilters) {
  return buildQuery({
    ...rest,
    condition: conditions.join(","),
    sort: sort === "newest" ? undefined : sort,
    page: page > 1 ? page : undefined,
  });
}

/** On a category page the category is part of the path, not of the query. */
export function listingsHref(filters: ListingFilters, fixedCategory = false) {
  return fixedCategory
    ? `/categories/${filters.category}${filtersToQuery({ ...filters, category: "" })}`
    : `/listings${filtersToQuery(filters)}`;
}
