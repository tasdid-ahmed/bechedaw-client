import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const good = "bg-[#e3efe6] text-[#2f5a3c]";
const bad = "bg-[#ffe6e1] text-[#a33a29]";
const styles: Record<string, string> = {
  approved: good,
  active: good,
  paid: good,
  delivered: good,
  pending: "bg-amber-100 text-amber-800",
  confirmed: "bg-sky-100 text-sky-800",
  shipped: "bg-indigo-100 text-indigo-800",
  rejected: bad,
  banned: bad,
  cancelled: bad,
  failed: bad,
  removed: bad,
  refunded: "bg-slate-200 text-slate-700",
  inactive: "bg-slate-200 text-slate-700",
  sold: "bg-slate-200 text-slate-700",
};

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  return (
    <Badge variant="secondary" className={cn("border-transparent capitalize", styles[status] ?? "", className)}>
      {status}
    </Badge>
  );
}