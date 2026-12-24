"use client";

import { useState } from "react";
import Link from "next/link";
import { ClipboardList, Eye, Search, Star, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { CONDITION_LABELS } from "@/lib/constants";
import { formatBDT, formatDate } from "@/lib/format";
import { buildQuery } from "@/lib/query";
import { useApiQuery } from "@/hooks/use-api-query";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import type { ApiList, ApiOne, ManagedListing, ManagedUser } from "@/types";
import { ListingDetailsDialog } from "@/components/admin/listing-details-dialog";
import { ListingThumb } from "@/components/listings/listing-thumb";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { Pager } from "@/components/shared/pager";
import { StatusBadge } from "@/components/shared/status-badge";
import { TableSkeleton } from "@/components/shared/table-skeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";

const PAGE_SIZE = 10;
type Action = { listing: ManagedListing; kind: "approve" | "reject" | "remove" };

const actionCopy = {
  approve: { title: "Approve this listing?", text: "will be visible to everyone on the marketplace.", confirm: "Approve", success: "Listing approved" },
  reject: { title: "Reject this listing?", text: "will go back to the seller with your reason.", confirm: "Reject", success: "Listing rejected" },
  remove: { title: "Remove this listing?", text: "will be taken off the marketplace and the seller will be told. This cannot be undone.", confirm: "Remove", success: "Listing removed" },
};

/** With a sellerId it shows that seller's listings, otherwise it opens on the approval queue. */
export function AdminListingsPanel({ sellerId }: { sellerId?: string }) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState(sellerId ? "all" : "pending");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [viewing, setViewing] = useState<ManagedListing | null>(null);
  const [action, setAction] = useState<Action | null>(null);
  const [reason, setReason] = useState("");
  const [reasonError, setReasonError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const q = useDebouncedValue(search.trim());

  const seller = useApiQuery<ApiOne<ManagedUser>>(sellerId ? `/admin/users/${sellerId}` : null).data?.data;
  const { data, loading, error, reload } = useApiQuery<ApiList<ManagedListing>>(
    `/admin/listings${buildQuery({ q, status: status === "all" ? undefined : status, seller: sellerId, sort, page, limit: PAGE_SIZE })}`,
  );
  const rows = data?.data ?? [];
  const copy = action ? actionCopy[action.kind] : null;

  function closeAction() {
    setAction(null);
    setReason("");
    setReasonError(null);
  }

  function openAction(next: Action) {
    setViewing(null);
    setAction(next);
  }

  async function confirmAction() {
    if (!action || !copy) return;
    if (action.kind === "reject" && reason.trim().length < 3) {
      setReasonError("Tell the seller what to fix");
      return;
    }
    setBusy(true);
    try {
      const path = `/admin/listings/${action.listing.id}`;
      if (action.kind === "remove") await apiFetch(path, { method: "DELETE" });
      else {
        await apiFetch(`${path}/${action.kind}`, {
          method: "PATCH",
          body: action.kind === "reject" ? JSON.stringify({ reason: reason.trim() }) : undefined,
        });
      }
      toast.success(copy.success);
      closeAction();
      // On a filtered page the last row has just left the list, so step back instead of showing an empty page.
      if (rows.length === 1 && page > 1) setPage(page - 1);
      else reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Action failed");
    } finally {
      setBusy(false);
    }
  }

  async function toggleFeatured(listing: ManagedListing) {
    setBusy(true);
    try {
      await apiFetch(`/admin/listings/${listing.id}/${listing.isFeatured ? "unfeature" : "feature"}`, { method: "PATCH" });
      toast.success(listing.isFeatured ? "Removed from featured" : "Listing featured on the home page");
      reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Action failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      {sellerId ? (
        <div className="mb-4 flex flex-wrap items-center gap-2 rounded-xl border bg-secondary px-4 py-2.5 text-sm">
          <span>
            Showing listings by <span className="font-semibold">{seller?.businessName || seller?.name || "this seller"}</span>
          </span>
          <Button asChild size="sm" variant="ghost" className="ml-auto">
            <Link href="/dashboard/admin/listings">
              <X className="size-4" /> Show all sellers
            </Link>
          </Button>
        </div>
      ) : null}

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Search by title"
            className="pl-9"
            aria-label="Search listings"
          />
        </div>
        <select
          value={status}
          onChange={(event) => {
            setStatus(event.target.value);
            setPage(1);
          }}
          className="h-9 rounded-md border bg-card px-3 text-sm"
          aria-label="Filter by status"
        >
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="sold">Sold</option>
          <option value="all">All statuses</option>
        </select>
        <select
          value={sort}
          onChange={(event) => {
            setSort(event.target.value);
            setPage(1);
          }}
          className="h-9 rounded-md border bg-card px-3 text-sm"
          aria-label="Sort listings"
        >
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
        </select>
      </div>

      {loading && !data ? (
        <TableSkeleton />
      ) : error && !data ? (
        <EmptyState icon={ClipboardList} title="Could not load listings" message={error} />
      ) : rows.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title={status === "pending" && !q ? "Nothing to review" : "No listings found"}
          message={status === "pending" && !q ? "New and edited listings appear here for approval." : "Try a different search or filter."}
        />
      ) : (
        <div className="rounded-xl border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Listing</TableHead>
                <TableHead>Seller</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((listing) => (
                <TableRow key={listing.id}>
                  <TableCell className="min-w-64 max-w-sm whitespace-normal">
                    <div className="flex items-center gap-3">
                      <ListingThumb src={listing.images[0]} />
                      <div className="min-w-0">
                        <p className="line-clamp-2 font-medium">{listing.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {listing.category?.name} · {CONDITION_LABELS[listing.condition]} · {formatDate(listing.createdAt)}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <p className="font-medium">{listing.seller?.businessName || listing.seller?.name || "Unknown"}</p>
                    <p className="text-xs text-muted-foreground">{listing.seller?.email}</p>
                  </TableCell>
                  <TableCell className="whitespace-nowrap font-medium">{formatBDT(listing.price)}</TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1.5">
                      <StatusBadge status={listing.status} />
                      {listing.seller?.isBanned ? <StatusBadge status="banned" /> : null}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-2">
                      <Button size="sm" variant="ghost" onClick={() => setViewing(listing)}>
                        <Eye className="size-4" /> View
                      </Button>
                      {listing.status === "pending" ? (
                        <>
                          <Button size="sm" onClick={() => openAction({ listing, kind: "approve" })}>
                            Approve
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => openAction({ listing, kind: "reject" })}>
                            Reject
                          </Button>
                        </>
                      ) : null}
                      {listing.status === "approved" ? (
                        <Button size="sm" variant="outline" disabled={busy} onClick={() => toggleFeatured(listing)}>
                          <Star className={listing.isFeatured ? "size-4 fill-current" : "size-4"} />
                          {listing.isFeatured ? "Unfeature" : "Feature"}
                        </Button>
                      ) : null}
                      <Button
                        size="icon-sm"
                        variant="outline"
                        className="text-destructive hover:text-destructive"
                        aria-label={`Remove ${listing.title}`}
                        title="Remove"
                        onClick={() => openAction({ listing, kind: "remove" })}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Pager page={page} totalPages={data?.meta.totalPages ?? 1} onChange={setPage} />

      {viewing ? (
        <ListingDetailsDialog
          listing={viewing}
          onClose={() => setViewing(null)}
          onApprove={() => openAction({ listing: viewing, kind: "approve" })}
          onReject={() => openAction({ listing: viewing, kind: "reject" })}
        />
      ) : null}

      <ConfirmDialog
        open={action !== null}
        onOpenChange={(open) => !open && closeAction()}
        title={copy?.title ?? ""}
        description={action && copy ? `"${action.listing.title}" ${copy.text}` : ""}
        confirmLabel={copy?.confirm}
        destructive={action?.kind !== "approve"}
        loading={busy}
        onConfirm={confirmAction}
      >
        {action?.kind === "reject" ? (
          <div className="space-y-2">
            <Textarea
              value={reason}
              onChange={(event) => {
                setReason(event.target.value);
                setReasonError(null);
              }}
              maxLength={300}
              rows={3}
              placeholder="Reason, shown to the seller"
              aria-label="Reason for rejecting"
              aria-invalid={reasonError !== null}
            />
            {reasonError ? <p className="text-sm text-destructive">{reasonError}</p> : null}
          </div>
        ) : null}
      </ConfirmDialog>
    </div>
  );
}
