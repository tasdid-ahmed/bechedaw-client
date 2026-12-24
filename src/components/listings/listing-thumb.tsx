import { ListingImage } from "@/components/listings/listing-image";

/** Small square photo for table rows. */
export function ListingThumb({ src }: { src: string }) {
  return <ListingImage src={src} alt="" width={48} height={48} className="size-12 shrink-0 rounded-lg bg-muted object-cover" />;
}
