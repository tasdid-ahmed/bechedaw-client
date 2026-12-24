import { BadgeCheck } from "lucide-react";
import { formatDate } from "@/lib/format";
import type { ListingDetails } from "@/types";
import { UserAvatar } from "@/components/layout/user-avatar";

/** Only approved sellers can have a public listing, so every seller shown here is verified. */
export function SellerCard({ seller }: { seller: NonNullable<ListingDetails["seller"]> }) {
  return (
    <section className="flex items-center gap-4 rounded-xl bg-secondary p-4" aria-label="Seller">
      <UserAvatar name={seller.name} image={seller.image} className="size-12 bg-card" />
      <div className="min-w-0">
        <p className="truncate font-heading font-semibold">{seller.name}</p>
        <p className="mt-0.5 flex items-center gap-1.5 text-sm font-medium text-ring">
          <BadgeCheck className="size-4" /> Verified seller
        </p>
        {seller.memberSince ? (
          <p className="mt-0.5 text-sm text-muted-foreground">Member since {formatDate(seller.memberSince)}</p>
        ) : null}
      </div>
    </section>
  );
}
