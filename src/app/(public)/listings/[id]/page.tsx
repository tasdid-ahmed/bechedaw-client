import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ShieldCheck } from "lucide-react";
import { ConditionBadge } from "@/components/listings/condition-badge";
import { ListingGrid, ListingGridSkeleton } from "@/components/listings/listing-card";
import { ListingGallery } from "@/components/listings/listing-gallery";
import { PriceTag } from "@/components/listings/price-tag";
import { SellerCard } from "@/components/listings/seller-card";
import { SellerReviews } from "@/components/reviews/seller-reviews";
import { Button } from "@/components/ui/button";
import { WishlistButton } from "@/components/wishlist/wishlist-button";
import { CONDITION_HINTS } from "@/lib/constants";
import { formatBDT, formatDate } from "@/lib/format";
import { parseListingFilters } from "@/lib/listing-filters";
import { getListing, getSellerReviews, searchListings } from "@/lib/public-api";
import { getCurrentUser } from "@/lib/session";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const listing = await getListing((await params).id);
  if (!listing) return { title: "Listing not found" };
  const description = `${formatBDT(listing.price)} in ${listing.location}. ${listing.description}`.slice(0, 155);
  return {
    title: listing.title,
    description,
    openGraph: { title: listing.title, description, images: listing.images.slice(0, 1) },
  };
}

async function SimilarListings({ category, exclude }: { category: string; exclude: string }) {
  const { data } = await searchListings(parseListingFilters({ category }));
  const similar = data.filter((listing) => listing.id !== exclude).slice(0, 4);
  if (similar.length === 0) return null;
  return (
    <section className="mt-16">
      <h2 className="mb-5 text-2xl font-bold">Similar listings</h2>
      <ListingGrid listings={similar} />
    </section>
  );
}

async function Reviews({ sellerId, sellerName }: { sellerId: string; sellerName: string }) {
  // The rest of the page still works when the reviews cannot load.
  const first = await getSellerReviews(sellerId).catch(() => null);
  if (!first) return null;
  return (
    <section id="seller-reviews" className="mt-12 max-w-3xl scroll-mt-24">
      <h2 className="mb-5 text-2xl font-bold break-words">Reviews of {sellerName}</h2>
      {first.data.length > 0 ? (
        <SellerReviews sellerId={sellerId} first={first} />
      ) : (
        <p className="text-muted-foreground">No reviews yet. Buyers can write one after their item is delivered.</p>
      )}
    </section>
  );
}

export default async function ListingPage({ params }: Props) {
  const [listing, user] = await Promise.all([params.then(({ id }) => getListing(id)), getCurrentUser()]);
  if (!listing) notFound();

  const facts: [string, React.ReactNode][] = [
    [
      "Category",
      listing.category?.isActive ? (
        <Link key="category" href={`/categories/${listing.category.slug}`} className="underline underline-offset-4 hover:text-ring">
          {listing.category.name}
        </Link>
      ) : (
        (listing.category?.name ?? "Not listed")
      ),
    ],
    ["Location", listing.location],
    ["Posted", formatDate(listing.createdAt)],
    ["Views", listing.views.toLocaleString("en-US")],
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted-foreground">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/listings" className="hover:text-foreground">
              Browse listings
            </Link>
          </li>
          {listing.category?.isActive ? (
            <li className="flex items-center gap-2">
              <span aria-hidden="true">/</span>
              <Link href={`/categories/${listing.category.slug}`} className="hover:text-foreground">
                {listing.category.name}
              </Link>
            </li>
          ) : null}
        </ol>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-12">
        <div className="min-w-0">
          <ListingGallery images={listing.images} title={listing.title} />
        </div>

        <div className="min-w-0 space-y-6">
          <div>
            <div className="flex items-start justify-between gap-4">
              <h1 className="min-w-0 text-3xl font-bold break-words md:text-4xl">{listing.title}</h1>
              {/* Sellers cannot save their own items. */}
              {user && user.id === listing.seller?.id ? null : (
                <WishlistButton
                  listingId={listing.id}
                  title={listing.title}
                  sold={listing.status === "sold"}
                  className="size-11"
                />
              )}
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-4">
              <PriceTag price={listing.price} size="lg" />
              {listing.status === "approved" && !listing.isReserved ? (
                <Button asChild size="lg" className="h-12 flex-1 text-base sm:max-w-60">
                  <Link href={`/checkout/${listing.id}`} prefetch={false}>
                    Buy now
                  </Link>
                </Button>
              ) : null}
            </div>
            {listing.status === "sold" ? (
              <p className="mt-5 rounded-xl border bg-card px-4 py-3 text-sm">
                <span className="font-semibold">This item is sold.</span> Similar listings are further down the page.
              </p>
            ) : listing.isReserved ? (
              <p className="mt-5 rounded-xl border bg-card px-4 py-3 text-sm">
                <span className="font-semibold">Reserved for now.</span> A buyer is paying for this item. If they do not
                finish, it is for sale again within 30 minutes. Is that you?{" "}
                <Link href={`/checkout/${listing.id}`} prefetch={false} className="font-medium underline underline-offset-4 hover:text-ring">
                  Continue your order
                </Link>
              </p>
            ) : (
              <p className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
                <ShieldCheck className="size-4 shrink-0 text-ring" /> Secure card payment with Stripe
              </p>
            )}
          </div>

          <p className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm">
            <ConditionBadge condition={listing.condition} />
            <span className="text-muted-foreground">{CONDITION_HINTS[listing.condition]}</span>
          </p>

          <dl className="divide-y rounded-xl border bg-card text-sm">
            {facts.map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4 px-4 py-3">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="min-w-0 text-right font-medium break-words">{value}</dd>
              </div>
            ))}
          </dl>

          {listing.seller ? <SellerCard seller={listing.seller} /> : null}
        </div>
      </div>

      <section className="mt-12 max-w-3xl">
        <h2 className="mb-3 text-2xl font-bold">Description</h2>
        <p className="leading-relaxed break-words whitespace-pre-line">{listing.description}</p>
      </section>

      {listing.seller ? (
        <Suspense>
          <Reviews sellerId={listing.seller.id} sellerName={listing.seller.name} />
        </Suspense>
      ) : null}

      {listing.category ? (
        <Suspense
          fallback={
            <div className="mt-16">
              <ListingGridSkeleton count={4} />
            </div>
          }
        >
          <SimilarListings category={listing.category.slug} exclude={listing.id} />
        </Suspense>
      ) : null}
    </div>
  );
}
