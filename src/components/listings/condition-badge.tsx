import { CONDITION_LABELS, type ListingCondition } from "@/lib/constants";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const styles: Record<ListingCondition, string> = {
  new: "bg-[#2f5a3c] text-white",
  "like-new": "bg-[#e3efe6] text-[#2f5a3c]",
  used: "bg-amber-100 text-amber-900",
  refurbished: "bg-sky-100 text-sky-900",
};

export function ConditionBadge({ condition, className }: { condition: ListingCondition; className?: string }) {
  return <Badge className={cn("border-transparent", styles[condition], className)}>{CONDITION_LABELS[condition]}</Badge>;
}
