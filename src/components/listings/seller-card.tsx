import { BadgeCheck } from "lucide-react";
import { formatDate } from "@/lib/format";
import type { ListingDetails } from "@/types";
import { UserAvatar } from "@/components/layout/user-avatar";
import { ReviewStars } from "@/components/reviews/review-stars";

/** Only approved sellers can have a public listing, so every seller shown here is verified. */
export function SellerCard({ seller }: { seller: NonNullable<ListingDetails["seller"]> }) {
  const { average, count } = seller.rating ?? { average: null, count: 0 };
  return (
    <section className="flex items-center gap-4 rounded-xl bg-secondary p-4" aria-label="Seller">
      <UserAvatar name={seller.name} image={seller.image} className="size-12 bg-card" />
      <div className="min-w-0">
        <p className="truncate font-heading font-semibold">{seller.name}</p>
        <p className="mt-0.5 flex items-center gap-1.5 text-sm font-medium text-ring">
          <BadgeCheck className="size-4" /> Verified seller
        </p>
        {average !== null ? (
          <a href="#seller-reviews" className="mt-1 flex flex-wrap items-center gap-x-2 text-sm underline-offset-4 hover:underline">
            <ReviewStars rating={average} />
            <span>
              <span className="font-semibold">{average.toFixed(1)}</span> from {count} {count === 1 ? "review" : "reviews"}
            </span>
          </a>
        ) : null}
        {seller.memberSince ? (
          <p className="mt-0.5 text-sm text-muted-foreground">Member since {formatDate(seller.memberSince)}</p>
        ) : null}
      </div>
    </section>
  );
}
