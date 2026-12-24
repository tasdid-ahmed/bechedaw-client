"use client";

import { useState } from "react";
import { Pencil, Plus, Tags, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { useApiQuery } from "@/hooks/use-api-query";
import type { ApiOne, Category } from "@/types";
import { CategoryFormDialog } from "@/components/admin/category-form-dialog";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { TableSkeleton } from "@/components/shared/table-skeleton";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export function AdminCategoriesPanel() {
  const { data, loading, error, reload } = useApiQuery<ApiOne<Category[]>>("/admin/categories");
  const [form, setForm] = useState<{ category: Category | null } | null>(null);
  const [deleting, setDeleting] = useState<Category | null>(null);
  const [busy, setBusy] = useState(false);
  const rows = data?.data ?? [];

  async function confirmDelete() {
    if (!deleting) return;
    setBusy(true);
    try {
      await apiFetch(`/admin/categories/${deleting.id}`, { method: "DELETE" });
      toast.success("Category deleted");
      setDeleting(null);
      reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete the category");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <Button onClick={() => setForm({ category: null })}>
          <Plus className="size-4" /> Add category
        </Button>
      </div>

      {loading && !data ? (
        <TableSkeleton rows={5} />
      ) : error && !data ? (
        <EmptyState icon={Tags} title="Could not load categories" message={error} />
      ) : rows.length === 0 ? (
        <EmptyState icon={Tags} title="No categories yet" message="Add the first category to organise listings." />
      ) : (
        <div className="rounded-xl border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Category</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Listings</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((category) => (
                <TableRow key={category.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-secondary text-sm font-semibold">
                        {category.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={category.image} alt="" className="size-full object-cover" />
                        ) : (
                          category.name.charAt(0)
                        )}
                      </div>
                      <div>
                        <p className="font-medium">{category.name}</p>
                        <p className="text-xs text-muted-foreground">/{category.slug}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="max-w-xs">
                    <p className="line-clamp-2 text-sm text-muted-foreground">{category.description || "No description"}</p>
                  </TableCell>
                  <TableCell>{category.listingCount}</TableCell>
                  <TableCell>
                    <StatusBadge status={category.isActive ? "active" : "inactive"} />
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-2">
                      <Button size="sm" variant="outline" onClick={() => setForm({ category })}>
                        <Pencil className="size-4" /> Edit
                      </Button>
                      {/* The hint sits around the button, because a disabled button does not react to the pointer. */}
                      <span title={category.listingCount > 0 ? "Categories with listings cannot be deleted. Deactivate it instead." : undefined}>
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-destructive hover:text-destructive"
                          disabled={category.listingCount > 0}
                          onClick={() => setDeleting(category)}
                        >
                          <Trash2 className="size-4" /> Delete
                        </Button>
                      </span>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {form ? (
        <CategoryFormDialog
          category={form.category}
          onClose={() => setForm(null)}
          onSaved={() => {
            setForm(null);
            reload();
          }}
        />
      ) : null}

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
        title="Delete this category?"
        description={`"${deleting?.name ?? ""}" will be removed permanently. This cannot be undone.`}
        confirmLabel="Delete"
        destructive
        loading={busy}
        onConfirm={confirmDelete}
      />
    </div>
  );
}