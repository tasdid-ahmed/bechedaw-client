import { ListingImage } from "@/components/listings/listing-image";
import { CONDITION_LABELS } from "@/lib/constants";
import { formatBDT, formatDate } from "@/lib/format";
import type { ManagedListing } from "@/types";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

/** Everything an admin needs to judge a listing: all photos, the full description and the seller. */
export function ListingDetailsDialog({
  listing,
  onClose,
  onApprove,
  onReject,
}: {
  listing: ManagedListing;
  onClose: () => void;
  onApprove: () => void;
  onReject: () => void;
}) {
  const rows: [string, string][] = [
    ["Price", formatBDT(listing.price)],
    ["Category", listing.category?.name ?? "Unknown"],
    ["Condition", CONDITION_LABELS[listing.condition]],
    ["Location", listing.location],
    ["Seller", listing.seller ? `${listing.seller.name} (${listing.seller.email})` : "Unknown"],
    ["Created", formatDate(listing.createdAt)],
  ];

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="pr-8">{listing.title}</DialogTitle>
          <DialogDescription asChild>
            <div>
              <StatusBadge status={listing.status} />
            </div>
          </DialogDescription>
        </DialogHeader>

        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {listing.images.map((url, index) => (
            <li key={`${url}-${index}`} className="relative aspect-square overflow-hidden rounded-xl border bg-muted">
              <a href={url} target="_blank" rel="noopener noreferrer" aria-label={`Open image ${index + 1} in full size`}>
                <ListingImage src={url} alt={`${listing.title}, image ${index + 1}`} fill sizes="(min-width: 640px) 210px, 45vw" className="object-cover" />
              </a>
            </li>
          ))}
        </ul>

        <p className="whitespace-pre-line text-sm">{listing.description}</p>

        <dl className="divide-y rounded-lg border text-sm">
          {rows.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4 px-3 py-2">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="min-w-0 break-words text-right font-medium">{value}</dd>
            </div>
          ))}
        </dl>
        {listing.rejectionReason ? (
          <p className="text-sm text-destructive">Rejection reason: {listing.rejectionReason}</p>
        ) : null}

        {listing.status === "pending" ? (
          <DialogFooter>
            <Button variant="outline" onClick={onReject}>
              Reject
            </Button>
            <Button onClick={onApprove}>Approve</Button>
          </DialogFooter>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
