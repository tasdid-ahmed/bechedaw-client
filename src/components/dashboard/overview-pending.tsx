import { CloudOff } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

type Props = { cards: 3 | 4; error: string | null; onRetry: () => void };

/** What an overview shows until its numbers are there, or when they could not be loaded. */
export function OverviewPending({ cards, error, onRetry }: Props) {
  if (error) {
    return (
      <EmptyState icon={CloudOff} title="Could not load your numbers" message={error}>
        <Button onClick={onRetry}>Try again</Button>
      </EmptyState>
    );
  }
  return (
    <div className="space-y-4" aria-busy="true">
      <div className={cards === 4 ? "grid gap-4 sm:grid-cols-2 xl:grid-cols-4" : "grid gap-4 sm:grid-cols-3"}>
        {Array.from({ length: cards }).map((_, index) => (
          <Skeleton key={index} className="h-28 rounded-xl" />
        ))}
      </div>
      <Skeleton className="h-96 rounded-xl" />
    </div>
  );
}
