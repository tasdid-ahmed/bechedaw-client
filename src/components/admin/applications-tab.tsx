"use client";

import { useState } from "react";
import { ExternalLink, Inbox } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { buildQuery } from "@/lib/query";
import { useApiQuery } from "@/hooks/use-api-query";
import type { ApiList, SellerApplication } from "@/types";
import { UserAvatar } from "@/components/layout/user-avatar";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { Pager } from "@/components/shared/pager";
import { StatusBadge } from "@/components/shared/status-badge";
import { TableSkeleton } from "@/components/shared/table-skeleton";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";

const PAGE_SIZE = 10;
type Target = { application: SellerApplication; mode: "approve" | "reject" };

export function ApplicationsTab() {
  const [status, setStatus] = useState("pending");
  const [page, setPage] = useState(1);
  const [target, setTarget] = useState<Target | null>(null);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);

  const { data, loading, error, reload } = useApiQuery<ApiList<SellerApplication>>(
    `/admin/seller-applications${buildQuery({ status: status === "all" ? undefined : status, page, limit: PAGE_SIZE })}`,
  );
  const rows = data?.data ?? [];

  async function confirmAction() {
    if (!target) return;
    setBusy(true);
    try {
      await apiFetch(`/admin/seller-applications/${target.application.id}/${target.mode}`, {
        method: "PATCH",
        body: target.mode === "reject" ? JSON.stringify({ reason: reason.trim() || undefined }) : undefined,
      });
      toast.success(target.mode === "approve" ? "Seller approved" : "Application rejected");
      setTarget(null);
      setReason("");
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
          <option value="all">All applications</option>
        </select>
      </div>

      {loading && !data ? (
        <TableSkeleton />
      ) : error && !data ? (
        <EmptyState icon={Inbox} title="Could not load applications" message={error} />
      ) : rows.length === 0 ? (
        <EmptyState icon={Inbox} title="No applications" message="Nothing matches this filter right now." />
      ) : (
        <div className="rounded-xl border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Applicant</TableHead>
                <TableHead>Business</TableHead>
                <TableHead>Document</TableHead>
                <TableHead>Submitted</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((application) => (
                <TableRow key={application.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <UserAvatar name={application.user?.name ?? "User"} image={application.user?.image ?? null} />
                      <div className="min-w-0">
                        <p className="truncate font-medium">{application.user?.name ?? "Unknown user"}</p>
                        <p className="truncate text-xs text-muted-foreground">{application.user?.email}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="max-w-xs">
                    <p className="font-medium">{application.businessName}</p>
                    <p className="line-clamp-2 text-xs text-muted-foreground">{application.businessDescription}</p>
                    {application.status === "rejected" && application.rejectionReason ? (
                      <p className="mt-1 text-xs text-destructive">Reason: {application.rejectionReason}</p>
                    ) : null}
                  </TableCell>
                  <TableCell>
                    <a
                      href={application.nidOrDocument}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-sm font-medium underline-offset-4 hover:underline"
                    >
                      View <ExternalLink className="size-3.5" />
                    </a>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">{formatDate(application.createdAt)}</TableCell>
                  <TableCell>
                    <StatusBadge status={application.status} />
                  </TableCell>
                  <TableCell className="text-right">
                    {application.status === "pending" ? (
                      <div className="flex justify-end gap-2">
                        <Button size="sm" onClick={() => setTarget({ application, mode: "approve" })}>
                          Approve
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => setTarget({ application, mode: "reject" })}>
                          Reject
                        </Button>
                      </div>
                    ) : (
                      <span className="text-xs text-muted-foreground">Reviewed</span>
                    )}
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
        onOpenChange={(open) => {
          if (!open) {
            setTarget(null);
            setReason("");
          }
        }}
        title={target?.mode === "approve" ? "Approve this seller?" : "Reject this application?"}
        description={
          target?.mode === "approve"
            ? `${target.application.user?.name ?? "This user"} will be able to create listings right away.`
            : `${target?.application.user?.name ?? "This user"} will be notified. You can add a reason below.`
        }
        confirmLabel={target?.mode === "approve" ? "Approve" : "Reject"}
        destructive={target?.mode === "reject"}
        loading={busy}
        onConfirm={confirmAction}
      >
        {target?.mode === "reject" ? (
          <Textarea
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            maxLength={300}
            rows={3}
            placeholder="Reason (optional, shown to the applicant)"
          />
        ) : null}
      </ConfirmDialog>
    </div>
  );
}