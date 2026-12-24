import { Check, X } from "lucide-react";
import { formatDateTime } from "@/lib/format";
import type { Order, OrderStatus } from "@/types";
import { cn } from "@/lib/utils";

const labels: Record<OrderStatus, string> = {
  pending: "Order placed",
  confirmed: "Paid",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
  refunded: "Refunded",
};
const route: OrderStatus[] = ["pending", "confirmed", "shipped", "delivered"];

/** What happened to the order and when, followed by the steps that are still ahead. */
export function OrderProgress({ order }: { order: Order }) {
  const ended = order.status === "cancelled" || order.status === "refunded";
  const done = order.timeline.map((entry) => ({ status: entry.status, at: entry.at as string | null }));
  const ahead = ended ? [] : route.slice(route.indexOf(order.status) + 1).map((status) => ({ status, at: null }));

  return (
    <ol className="flex flex-col sm:flex-row" aria-label="Order progress">
      {[...done, ...ahead].map((step, index, steps) => {
        const stopped = step.status === "cancelled" || step.status === "refunded";
        const nextDone = Boolean(steps[index + 1]?.at);
        return (
          <li key={step.status} className="relative flex flex-1 gap-3 pb-6 last:pb-0 sm:flex-col sm:pb-0">
            {index < steps.length - 1 ? (
              <span
                aria-hidden="true"
                className={cn(
                  "absolute top-7 bottom-0 left-3.5 w-0.5 -translate-x-1/2 sm:top-3.5 sm:right-0 sm:bottom-auto sm:left-7 sm:h-0.5 sm:w-auto sm:translate-x-0 sm:-translate-y-1/2",
                  nextDone ? "bg-ring" : "bg-border",
                )}
              />
            ) : null}
            <span
              aria-hidden="true"
              className={cn(
                "relative flex size-7 shrink-0 items-center justify-center rounded-full border-2 bg-card",
                step.at && (stopped ? "border-[#a33a29] bg-[#a33a29] text-white" : "border-ring bg-ring text-white"),
              )}
            >
              {step.at ? stopped ? <X className="size-4" /> : <Check className="size-4" /> : null}
            </span>
            <span className="pr-3 text-sm">
              <span className={cn("block font-medium", !step.at && "text-muted-foreground")}>{labels[step.status]}</span>
              <span className="block text-xs text-muted-foreground">{step.at ? formatDateTime(step.at) : "Not yet"}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
