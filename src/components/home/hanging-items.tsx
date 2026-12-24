"use client";

import { ListingImage } from "@/components/listings/listing-image";
import Link from "next/link";
import { motion, MotionConfig } from "motion/react";
import { cn } from "@/lib/utils";
import type { ListingCardData } from "@/types";
import { PriceTag } from "@/components/listings/price-tag";

// Different string lengths, so the items hang unevenly like on a real shop rail.
const strings = ["h-14 lg:h-20", "h-24 lg:h-40", "h-10 lg:h-12"];
const swing = [-9, 6, -4, 2, 0];

/** Real featured listings hanging from a shop rail. They swing once when the page opens. */
export function HangingItems({ listings }: { listings: Pick<ListingCardData, "id" | "title" | "image" | "price">[] }) {
  return (
    <MotionConfig reducedMotion="user">
      <div className="relative">
        {/* The rail runs off the right edge of the screen. */}
        <div aria-hidden="true" className="absolute -right-[50vw] left-0 top-0 h-1.5 rounded-full bg-white/25" />
        <ul className="flex justify-around gap-4 pt-1">
          {listings.slice(0, 3).map((listing, index) => (
            <motion.li
              key={listing.id}
              className={cn("flex w-36 origin-top flex-col items-center sm:w-40 lg:w-44", index === 2 && "hidden sm:flex")}
              initial={{ rotate: swing[0] }}
              animate={{ rotate: index % 2 ? swing.map((angle) => -angle) : swing }}
              whileHover={{ rotate: index % 2 ? -2 : 2, transition: { duration: 0.3 } }}
              transition={{ duration: 2.4, ease: "easeInOut", delay: index * 0.1 }}
            >
              <span aria-hidden="true" className={cn("w-px bg-white/50", strings[index])} />
              <Link
                href={`/listings/${listing.id}`}
                prefetch={false} // It would count as a view of the listing.
                className="relative block w-full rounded-xl bg-white p-2 pt-6 text-primary outline-none focus-visible:ring-3 focus-visible:ring-accent"
              >
                <span aria-hidden="true" className="absolute left-1/2 top-2 size-2.5 -translate-x-1/2 rounded-full bg-primary" />
                <span className="relative block aspect-square overflow-hidden rounded-lg">
                  <ListingImage src={listing.image} alt="" fill sizes="180px" loading="eager" className="object-cover" />
                </span>
                <span className="mt-2 mb-3 line-clamp-1 px-1 text-sm font-medium">{listing.title}</span>
                <PriceTag price={listing.price} tone="lime" className="absolute -bottom-3.5 left-1/2 -translate-x-1/2" />
              </Link>
            </motion.li>
          ))}
        </ul>
      </div>
    </MotionConfig>
  );
}
