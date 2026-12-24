"use client";

import { useState } from "react";
import Link from "next/link";
import { Package, Receipt, Search, Store } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { buildQuery } from "@/lib/query";
import { useApiQuery } from "@/hooks/use-api-query";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import type { ApiList, ManagedUser } from "@/types";
import { UserAvatar } from "@/components/layout/user-avatar";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { Pager } from "@/components/shared/pager";
import { StatusBadge } from "@/components/shared/status-badge";
import { TableSkeleton } from "@/components/shared/table-skeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const PAGE_SIZE = 10;

export function SellerAccountsTab() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [target, setTarget] = useState<ManagedUser | null>(null);
  const [busy, setBusy] = useState(false);
  const q = useDebouncedValue(search.trim());

  const { data, loading, error, reload } = useApiQuery<ApiList<ManagedUser>>(
    `/admin/sellers${buildQuery({ q, status: status === "all" ? undefined : status, page, limit: PAGE_SIZE })}`,
  );
  const rows = data?.data ?? [];

  async function toggleBan() {
    if (!target) return;
    const banning = !target.isBanned;
    setBusy(true);
    try {
      await apiFetch(`/admin/users/${target.id}/${banning ? "ban" : "unban"}`, { method: "PATCH" });
      toast.success(banning ? "Seller banned" : "Seller unbanned");
      setTarget(null);
      reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Action failed");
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
            placeholder="Search name, email or business"
            className="pl-9"
            aria-label="Search sellers"
          />
        </div>
        <select
          value={status}
          onChange={(event) => {
            setStatus(event.target.value);
            setPage(1);
          }}
          className="h-9 rounded-md border bg-card px-3 text-sm"
          aria-label="Filter by seller status"
        >
          <option value="all">All statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {loading && !data ? (
        <TableSkeleton />
      ) : error && !data ? (
        <EmptyState icon={Store} title="Could not load sellers" message={error} />
      ) : rows.length === 0 ? (
        <EmptyState icon={Store} title="No sellers found" message="Try a different search or filter." />
      ) : (
        <div className="rounded-xl border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Seller</TableHead>
                <TableHead>Business</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((seller) => (
                <TableRow key={seller.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <UserAvatar name={seller.name} image={seller.image} />
                      <div className="min-w-0">
                        <p className="truncate font-medium">{seller.name}</p>
                        <p className="truncate text-xs text-muted-foreground">{seller.email}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="min-w-36 max-w-48 whitespace-normal">{seller.businessName || <span className="text-muted-foreground">Not provided</span>}</TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1.5">
                      <StatusBadge status={seller.sellerStatus ?? "pending"} />
                      {seller.isBanned ? <StatusBadge status="banned" /> : null}
                    </div>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">{formatDate(seller.createdAt)}</TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-2">
                      <Button asChild size="sm" variant="ghost">
                        <Link href={`/dashboard/admin/listings?seller=${seller.id}`}>
                          <Package className="size-4" /> Listings
                        </Link>
                      </Button>
                      <Button asChild size="sm" variant="ghost">
                        <Link href={`/dashboard/admin/orders?seller=${seller.id}`}>
                          <Receipt className="size-4" /> Sales
                        </Link>
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => setTarget(seller)}>
                        {seller.isBanned ? "Unban" : "Ban"}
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
        open={target !== null}
        onOpenChange={(open) => !open && setTarget(null)}
        title={target?.isBanned ? "Unban this seller?" : "Ban this seller?"}
        description={
          target?.isBanned
            ? `${target.name} will be able to log in and sell again.`
            : `${target?.name ?? "This seller"} will be blocked from logging in and their listings will be hidden.`
        }
        confirmLabel={target?.isBanned ? "Unban" : "Ban seller"}
        destructive={!target?.isBanned}
        loading={busy}
        onConfirm={toggleBan}
      />
    </div>
  );
}