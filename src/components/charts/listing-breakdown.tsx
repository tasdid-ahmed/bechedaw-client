import type { ListingTotals } from "@/types";
import { Panel } from "@/components/dashboard/panel";
import { cn } from "@/lib/utils";

const parts = [
  { key: "approved", label: "Active", color: "bg-chart-3" },
  { key: "pending", label: "Waiting for approval", color: "bg-chart-4" },
  { key: "sold", label: "Sold", color: "bg-chart-6" },
  { key: "rejected", label: "Rejected", color: "bg-chart-5" },
] as const;

/** How the listings split over their statuses: one bar, with the figures listed under it. */
export function ListingBreakdown({ totals, href, className }: { totals: ListingTotals; href: string; className?: string }) {
  return (
    <Panel title="Listing status" link={{ href, label: "All listings" }} className={className}>
      {totals.total === 0 ? (
        <p className="py-16 text-center text-sm text-muted-foreground">No listings yet.</p>
      ) : (
        <>
          <div className="flex h-2 gap-0.5 overflow-hidden rounded-full" aria-hidden="true">
            {parts.map(({ key, color }) =>
              totals[key] > 0 ? <span key={key} className={cn("min-w-1 basis-0", color)} style={{ flexGrow: totals[key] }} /> : null,
            )}
          </div>
          <dl className="mt-4 divide-y text-sm">
            {parts.map(({ key, label, color }) => (
              <div key={key} className="flex items-center gap-3 py-2.5">
                <span className={cn("size-2.5 shrink-0 rounded-xs", color)} />
                <dt className="flex-1">{label}</dt>
                <dd className="font-semibold tabular-nums">{totals[key]}</dd>
                <dd className="w-10 text-right text-muted-foreground tabular-nums">
                  {Math.round((totals[key] / totals.total) * 100)}%
                </dd>
              </div>
            ))}
          </dl>
        </>
      )}
    </Panel>
  );
}
