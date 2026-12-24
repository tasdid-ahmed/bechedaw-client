import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PublicPageHeader } from "@/components/layout/public-page-header";
import { ListingBrowser } from "@/components/listings/listing-browser";
import { parseListingFilters, type SearchParams } from "@/lib/listing-filters";
import { getCategory } from "@/lib/public-api";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<SearchParams> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const category = await getCategory((await params).slug);
  return category ? { title: category.name, description: category.description } : { title: "Category not found" };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const category = await getCategory(slug);
  if (!category) notFound();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <PublicPageHeader title={category.name} description={category.description} />
      <ListingBrowser filters={{ ...parseListingFilters(query), category: category.slug }} categories={[]} fixedCategory />
    </div>
  );
}
