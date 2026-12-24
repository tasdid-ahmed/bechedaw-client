import type { AdminAnalytics } from "@/types";
import { Panel } from "@/components/dashboard/panel";

export function PopularCategories({ categories }: { categories: AdminAnalytics["categories"] }) {
  const most = categories[0]?.listings ?? 0;
  return (
    <Panel title="Popular categories" link={{ href: "/dashboard/admin/categories", label: "All categories" }}>
      {categories.length === 0 ? (
        <p className="py-16 text-center text-sm text-muted-foreground">No listings yet.</p>
      ) : (
        <ol className="space-y-4 text-sm">
          {categories.map(({ id, name, listings }) => (
            <li key={id}>
              <p className="flex justify-between gap-4">
                <span className="truncate">{name ?? "Deleted category"}</span>
                <span className="font-semibold tabular-nums">{listings}</span>
              </p>
              <span className="mt-1.5 block h-2 rounded-r-sm bg-chart-1" style={{ width: `${(listings / most) * 100}%` }} />
            </li>
          ))}
        </ol>
      )}
    </Panel>
  );
}
