import { formatBDT } from "@/lib/format";
import { cn } from "@/lib/utils";

const sizes = {
  sm: { tag: "h-7 pl-6 pr-2.5 text-sm", hole: "left-2.5 size-1.5" },
  lg: { tag: "h-12 pl-10 pr-5 text-2xl", hole: "left-4 size-2.5" },
};
const tones = {
  navy: { tag: "bg-primary text-primary-foreground", hole: "bg-accent" },
  lime: { tag: "bg-accent text-accent-foreground", hole: "bg-primary" },
};

/** A shop price tag with a punched hole. Lime is for dark surfaces only. */
export function PriceTag({
  price,
  size = "sm",
  tone = "navy",
  className,
}: {
  price: number;
  size?: keyof typeof sizes;
  tone?: keyof typeof tones;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "relative inline-flex w-fit items-center whitespace-nowrap font-heading font-bold tabular-nums",
        "[clip-path:polygon(0.8em_0,100%_0,100%_100%,0.8em_100%,0_50%)]",
        sizes[size].tag,
        tones[tone].tag,
        className,
      )}
    >
      <span aria-hidden="true" className={cn("absolute rounded-full", sizes[size].hole, tones[tone].hole)} />
      {formatBDT(price)}
    </span>
  );
}
