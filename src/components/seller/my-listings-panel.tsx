"use client";

import { useState } from "react";
import Link from "next/link";
import { Package, PackagePlus, Pencil, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { CONDITION_LABELS } from "@/lib/constants";
import { formatBDT, formatDate } from "@/lib/format";
import { buildQuery } from "@/lib/query";
import { useApiQuery } from "@/hooks/use-api-query";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import type { ApiList, ManagedListing } from "@/types";
import { ListingThumb } from "@/components/listings/listing-thumb";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { Pager } from "@/components/shared/pager";
import { StatusBadge } from "@/components/shared/status-badge";
import { TableSkeleton } from "@/components/shared/table-skeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const PAGE_SIZE = 10;

export function MyListingsPanel() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [deleting, setDeleting] = useState<ManagedListing | null>(null);
  const [busy, setBusy] = useState(false);
  const q = useDebouncedValue(search.trim());

  const { data, loading, error, reload } = useApiQuery<ApiList<ManagedListing>>(
    `/seller/listings${buildQuery({ q, status: status === "all" ? undefined : status, page, limit: PAGE_SIZE })}`,
  );
  const rows = data?.data ?? [];
  const filtered = q !== "" || status !== "all";

  async function confirmDelete() {
    if (!deleting) return;
    setBusy(true);
    try {
      await apiFetch(`/seller/listings/${deleting.id}`, { method: "DELETE" });
      toast.success("Listing deleted");
      setDeleting(null);
      // The last row of a page is gone, so step back instead of showing an empty page.
      if (rows.length === 1 && page > 1) setPage(page - 1);
      else reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete the listing");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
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
            aria-label="Search my listings"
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
          <option value="all">All statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="sold">Sold</option>
        </select>
        <Button asChild className="sm:ml-auto">
          <Link href="/dashboard/seller/listings/create">
            <PackagePlus className="size-4" /> Create listing
          </Link>
        </Button>
      </div>

      {loading && !data ? (
        <TableSkeleton />
      ) : error && !data ? (
        <EmptyState icon={Package} title="Could not load your listings" message={error} />
      ) : rows.length === 0 ? (
        <EmptyState
          icon={Package}
          title={filtered ? "No listings found" : "You have no listings yet"}
          message={filtered ? "Try a different search or status." : "Create your first listing to start selling."}
        />
      ) : (
        <div className="rounded-xl border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Listing</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Views</TableHead>
                <TableHead>Created</TableHead>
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
                          {listing.category?.name} · {CONDITION_LABELS[listing.condition]}
                        </p>
                        {listing.status === "rejected" && listing.rejectionReason ? (
                          <p className="mt-1 text-xs text-destructive">Reason: {listing.rejectionReason}</p>
                        ) : null}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="whitespace-nowrap font-medium">{formatBDT(listing.price)}</TableCell>
                  <TableCell>
                    <StatusBadge status={listing.status} />
                    {listing.isReserved ? <p className="mt-1 text-xs text-muted-foreground">Reserved by a buyer</p> : null}
                  </TableCell>
                  <TableCell>{listing.views}</TableCell>
                  <TableCell className="whitespace-nowrap">{formatDate(listing.createdAt)}</TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-2">
                      {listing.status !== "sold" && !listing.isReserved ? (
                        <Button asChild size="sm" variant="outline">
                          <Link href={`/dashboard/seller/listings/${listing.id}/edit`}>
                            <Pencil className="size-4" /> Edit
                          </Link>
                        </Button>
                      ) : null}
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-destructive hover:text-destructive"
                        onClick={() => setDeleting(listing)}
                      >
                        <Trash2 className="size-4" /> Delete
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

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
        title="Delete this listing?"
        description={`"${deleting?.title ?? ""}" will be taken off the marketplace. This cannot be undone. Past orders keep their details.`}
        confirmLabel="Delete"
        destructive
        loading={busy}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
