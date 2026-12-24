import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  label: string;
  value: number;
  /** Breaks between "3 active," and "1 pending", never inside them. */
  note?: string;
  icon: LucideIcon;
  href: string;
  /** Marks something that waits for this person. */
  attention?: boolean;
};

export function StatCard({ label, value, note, icon: Icon, href, attention }: Props) {
  return (
    <Link
      href={href}
      className="flex items-start gap-4 rounded-xl border bg-card p-5 outline-none transition-colors hover:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <span
        className={cn(
          "flex size-11 shrink-0 items-center justify-center rounded-lg",
          attention ? "bg-[#ffe6e1] text-[#a33a29]" : "bg-secondary text-ring",
        )}
      >
        <Icon className="size-5" />
      </span>
      <span className="min-w-0">
        <span className="block text-sm text-muted-foreground">{label}</span>
        <span className="block font-heading text-3xl font-bold">{value.toLocaleString("en-US")}</span>
        {note ? <span className="mt-0.5 block text-sm text-muted-foreground">{note.replace(/(\d) /g, "$1\u00a0")}</span> : null}
      </span>
    </Link>
  );
}
