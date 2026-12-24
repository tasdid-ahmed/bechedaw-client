import { ListingImage } from "@/components/listings/listing-image";
import Link from "next/link";
import { MapPin } from "lucide-react";
import type { ListingCardData } from "@/types";
import { ConditionBadge } from "@/components/listings/condition-badge";
import { PriceTag } from "@/components/listings/price-tag";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { WishlistButton } from "@/components/wishlist/wishlist-button";
import { cn } from "@/lib/utils";

const gridClass = { 3: "sm:grid-cols-2 xl:grid-cols-3", 4: "sm:grid-cols-2 lg:grid-cols-4" };

type CardOptions = {
  showFeatured?: boolean;
  /** Called after the heart was used, for pages that list the wishlist itself. */
  onWishlistChange?: () => void;
};

export function ListingCard({ listing, showFeatured = true, onWishlistChange }: CardOptions & { listing: ListingCardData }) {
  const sold = listing.status === "sold";
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-xl border bg-card transition-shadow hover:shadow-lg hover:shadow-primary/10 has-focus-visible:ring-3 has-focus-visible:ring-ring/50">
      <div className="relative aspect-4/3 bg-white sm:aspect-square">
        <ListingImage
          src={listing.image}
          alt=""
          fill
          sizes="(min-width: 1024px) 300px, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none"
        />
        <div className="absolute left-3 top-3 flex gap-1.5">
          <ConditionBadge condition={listing.condition} />
          {sold ? <Badge className="border-transparent bg-primary text-primary-foreground">Sold</Badge> : null}
          {listing.isReserved ? <Badge className="border-transparent bg-primary text-primary-foreground">Reserved</Badge> : null}
          {showFeatured && listing.isFeatured ? (
            <Badge className="border-transparent bg-[#f2664f] text-primary">Featured</Badge>
          ) : null}
        </div>
        <PriceTag price={listing.price} className="absolute bottom-3 left-3" />
        {/* Above the link that covers the card. */}
        <WishlistButton
          listingId={listing.id}
          title={listing.title}
          sold={sold}
          onChanged={onWishlistChange}
          className="absolute right-3 bottom-3 z-10"
        />
      </div>

      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs text-muted-foreground">{listing.category?.name}</p>
        <h3 className="mt-1 line-clamp-1 font-semibold">
          {/* The link covers the whole card, so there is one large target and one tab stop. */}
          {/* No prefetch: it would count as a view of the listing. */}
          <Link href={`/listings/${listing.id}`} prefetch={false} className="outline-none after:absolute after:inset-0">
            {listing.title}
          </Link>
        </h3>
        <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">{listing.shortDescription}</p>
        <p className="mt-3 flex items-center gap-1.5 text-sm text-muted-foreground">
          <MapPin className="size-4 shrink-0 text-ring" />
          <span className="truncate">{listing.location}</span>
        </p>
        <span
          aria-hidden="true"
          className="mt-4 flex h-9 items-center justify-center rounded-lg border text-sm font-medium transition-colors group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground"
        >
          View Details
        </span>
      </div>
    </article>
  );
}

export function ListingGrid({
  listings,
  columns = 4,
  ...options
}: CardOptions & { listings: ListingCardData[]; columns?: 3 | 4 }) {
  return (
    <ul className={cn("grid gap-5", gridClass[columns])}>
      {listings.map((listing) => (
        <li key={listing.id}>
          <ListingCard listing={listing} {...options} />
        </li>
      ))}
    </ul>
  );
}

export function ListingGridSkeleton({ count = 8, columns = 4 }: { count?: number; columns?: 3 | 4 }) {
  return (
    <div className={cn("grid gap-5", gridClass[columns])} aria-busy="true" aria-label="Loading listings">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="overflow-hidden rounded-xl border bg-card">
          <Skeleton className="aspect-4/3 rounded-none sm:aspect-square" />
          <div className="space-y-2.5 p-4">
            <Skeleton className="h-3 w-1/3" />
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="mt-4 h-9 w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}
