"use client";

import { useState } from "react";
import Link from "next/link";
import { Eye, Search, Users } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/format";
import { orderNumber } from "@/lib/orders";
import { buildQuery } from "@/lib/query";
import { useApiQuery } from "@/hooks/use-api-query";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import type { ApiList, ApiOne, ManagedUser } from "@/types";
import { UserAvatar } from "@/components/layout/user-avatar";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { Pager } from "@/components/shared/pager";
import { StatusBadge } from "@/components/shared/status-badge";
import { TableSkeleton } from "@/components/shared/table-skeleton";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const PAGE_SIZE = 10;
type Action = { user: ManagedUser; kind: "ban" | "unban" | "promote" };

function actionCopy(action: Action) {
  const name = action.user.name;
  switch (action.kind) {
    case "ban":
      return {
        title: "Ban this user?",
        description: `${name} will be blocked from logging in and using the marketplace.`,
        confirm: "Ban user",
        destructive: true,
        success: "User banned",
      };
    case "unban":
      return {
        title: "Unban this user?",
        description: `${name} will be able to log in again.`,
        confirm: "Unban",
        destructive: false,
        success: "User unbanned",
      };
    default:
      return {
        title: "Promote to seller?",
        description: `${name} becomes an approved seller immediately and can create listings.`,
        confirm: "Promote",
        destructive: false,
        success: "User promoted to seller",
      };
  }
}

function DetailsDialog({ userId, onClose }: { userId: string; onClose: () => void }) {
  const { data, loading } = useApiQuery<ApiOne<ManagedUser>>(`/admin/users/${userId}`);
  const user = data?.data;
  const rows: [string, string][] = user
    ? [
        ["Email", user.email],
        ["Phone", user.phone || "Not provided"],
        ["Address", user.address || "Not provided"],
        ["Joined", formatDate(user.createdAt)],
        ["Status", user.isBanned ? "Banned" : "Active"],
      ]
    : [];

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{user?.name ?? "User details"}</DialogTitle>
          <DialogDescription>Profile information and order history.</DialogDescription>
        </DialogHeader>
        {loading && !user ? (
          <Skeleton className="h-40 rounded-lg" />
        ) : user ? (
          <div className="min-w-0 space-y-4">
            <div className="flex items-center gap-3">
              <UserAvatar name={user.name} image={user.image} className="size-14" />
              <div>
                <p className="font-semibold">{user.name}</p>
                <p className="text-sm text-muted-foreground">Buyer account</p>
              </div>
            </div>
            <dl className="divide-y rounded-lg border text-sm">
              {rows.map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4 px-3 py-2">
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="text-right font-medium">{value}</dd>
                </div>
              ))}
            </dl>
            <div>
              <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                <p className="font-semibold">Latest orders</p>
                {user.recentOrders?.length ? (
                  <Link href={`/dashboard/admin/orders?buyer=${user.id}`} className="underline underline-offset-4 hover:text-ring">
                    See all purchases
                  </Link>
                ) : null}
              </div>
              {user.recentOrders?.length ? (
                <ul className="divide-y rounded-lg border text-sm">
                  {user.recentOrders.map((order) => (
                    <li key={order.id} className="flex items-center justify-between gap-3 px-3 py-2">
                      <div className="min-w-0">
                        <Link href={`/dashboard/admin/orders/${order.id}`} className="block truncate font-medium hover:underline">
                          {order.listingSnapshot.title}
                        </Link>
                        <p className="text-xs text-muted-foreground">
                          {order.as === "buyer" ? "Bought" : "Sold"} for {formatBDT(order.amount)}, {orderNumber(order.id)}
                        </p>
                      </div>
                      <StatusBadge status={order.status} />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="rounded-lg bg-muted/60 px-3 py-2 text-sm text-muted-foreground">No orders yet.</p>
              )}
            </div>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Could not load this user.</p>
        )}
      </DialogContent>
    </Dialog>
  );
}

export function AdminUsersPanel() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [action, setAction] = useState<Action | null>(null);
  const [detailsId, setDetailsId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const q = useDebouncedValue(search.trim());

  const { data, loading, error, reload } = useApiQuery<ApiList<ManagedUser>>(
    `/admin/users${buildQuery({ q, page, limit: PAGE_SIZE })}`,
  );
  const rows = data?.data ?? [];
  const copy = action ? actionCopy(action) : null;

  async function confirmAction() {
    if (!action || !copy) return;
    setBusy(true);
    try {
      const path = action.kind === "promote" ? "promote-seller" : action.kind;
      await apiFetch(`/admin/users/${action.user.id}/${path}`, { method: "PATCH" });
      toast.success(copy.success);
      setAction(null);
      reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Action failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <div className="mb-4 relative w-full max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
          placeholder="Search by name or email"
          className="pl-9"
          aria-label="Search users"
        />
      </div>

      {loading && !data ? (
        <TableSkeleton />
      ) : error && !data ? (
        <EmptyState icon={Users} title="Could not load users" message={error} />
      ) : rows.length === 0 ? (
        <EmptyState icon={Users} title="No users found" message="Try a different search." />
      ) : (
        <div className="rounded-xl border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <UserAvatar name={user.name} image={user.image} />
                      <div className="min-w-0">
                        <p className="truncate font-medium">{user.name}</p>
                        <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">{formatDate(user.createdAt)}</TableCell>
                  <TableCell>
                    <StatusBadge status={user.isBanned ? "banned" : "active"} />
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap justify-end gap-2">
                      <Button size="sm" variant="ghost" onClick={() => setDetailsId(user.id)}>
                        <Eye className="size-4" /> Details
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => setAction({ user, kind: "promote" })} disabled={user.isBanned}>
                        Make seller
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => setAction({ user, kind: user.isBanned ? "unban" : "ban" })}>
                        {user.isBanned ? "Unban" : "Ban"}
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

      {detailsId ? <DetailsDialog userId={detailsId} onClose={() => setDetailsId(null)} /> : null}

      <ConfirmDialog
        open={action !== null}
        onOpenChange={(open) => !open && setAction(null)}
        title={copy?.title ?? ""}
        description={copy?.description ?? ""}
        confirmLabel={copy?.confirm}
        destructive={copy?.destructive}
        loading={busy}
        onConfirm={confirmAction}
      />
    </div>
  );
}