import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ListingImage } from "@/components/listings/listing-image";
import { PriceTag } from "@/components/listings/price-tag";
import { CONDITION_LABELS } from "@/lib/constants";
import { buildQuery } from "@/lib/query";
import type { AssistantReply, ListingCardData } from "@/types";

function ListingRow({ listing, onOpen }: { listing: ListingCardData; onOpen: () => void }) {
  return (
    <Link
      href={`/listings/${listing.id}`}
      // No prefetch: it would count as a view of the listing.
      prefetch={false}
      onClick={onOpen}
      className="group flex gap-3 rounded-xl border bg-card p-2 outline-none transition-colors hover:border-primary focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <span className="relative size-20 shrink-0 overflow-hidden rounded-lg bg-muted">
        <ListingImage src={listing.image} alt="" fill sizes="80px" className="object-cover" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
        <span className="truncate text-sm font-semibold group-hover:underline group-hover:underline-offset-4">{listing.title}</span>
        <PriceTag price={listing.price} />
        <span className="truncate text-xs text-muted-foreground">
          {listing.isReserved ? "Reserved for now" : CONDITION_LABELS[listing.condition]}, {listing.location}
        </span>
      </span>
    </Link>
  );
}

/** The assistant's words, then the real listings and pages they lead to. */
export function AssistantAnswer({ answer, onOpen }: { answer: AssistantReply; onOpen: () => void }) {
  const { reply, listings, categories, search } = answer;
  const hasMore = search !== null && listings.length > 0 && search.total > listings.length;
  return (
    <div className="space-y-3">
      <p className="max-w-[95%] text-sm leading-relaxed break-words whitespace-pre-line">{reply}</p>
      {listings.length > 0 ? (
        <ul className="space-y-2">
          {listings.map((listing) => (
            <li key={listing.id}>
              <ListingRow listing={listing} onOpen={onOpen} />
            </li>
          ))}
        </ul>
      ) : null}
      {hasMore || categories.length > 0 ? (
        <p className="flex flex-wrap gap-x-4 gap-y-1.5 text-sm font-medium">
          {hasMore ? (
            <Link href={`/listings${buildQuery(search.query)}`} onClick={onOpen} className="underline underline-offset-4 hover:text-ring">
              See all {search.total} matches
            </Link>
          ) : null}
          {categories.map((category) => (
            <Link
              key={category.slug}
              href={`/categories/${category.slug}`}
              onClick={onOpen}
              className="inline-flex items-center gap-0.5 underline underline-offset-4 hover:text-ring"
            >
              {category.name} <ArrowUpRight className="size-3.5" />
            </Link>
          ))}
        </p>
      ) : null}
    </div>
  );
}
