"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { ListingImage } from "@/components/listings/listing-image";

/** One large photo, with thumbnails when there is more than one. */
export function ListingGallery({ images, title }: { images: string[]; title: string }) {
  const [selected, setSelected] = useState(0);

  return (
    <>
      {/* All photos are stacked, so the next one is already loaded when it is chosen. */}
      <div className="relative aspect-square overflow-hidden rounded-xl border bg-white sm:aspect-4/3">
        {images.map((image, index) => (
          <ListingImage
            key={`${image}-${index}`}
            src={image}
            alt={images.length > 1 ? `${title}, photo ${index + 1} of ${images.length}` : title}
            aria-hidden={index !== selected}
            fill
            preload={index === 0}
            sizes="(min-width: 1024px) 700px, 100vw"
            className={cn(
              "object-contain transition-opacity duration-200 motion-reduce:transition-none",
              index !== selected && "opacity-0",
            )}
          />
        ))}
      </div>
      {images.length > 1 ? (
        <ul className="mt-3 grid grid-cols-5 gap-3">
          {images.map((image, index) => (
            <li key={`${image}-${index}`}>
              <button
                type="button"
                onClick={() => setSelected(index)}
                aria-label={`Show photo ${index + 1}`}
                aria-pressed={index === selected}
                className={cn(
                  "relative block aspect-square w-full overflow-hidden rounded-lg border-2 bg-white outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                  index === selected ? "border-primary" : "border-transparent opacity-70 hover:opacity-100",
                )}
              >
                <ListingImage src={image} alt="" fill sizes="140px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </>
  );
}
