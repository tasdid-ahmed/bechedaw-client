import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

const linkClass =
  "flex h-10 min-w-10 items-center justify-center gap-1 rounded-lg border bg-card px-3 text-sm font-medium outline-none hover:border-primary focus-visible:ring-3 focus-visible:ring-ring/50";

/** Page numbers as real links, so every page can be shared and opened in a new tab. */
export function PageLinks({ page, totalPages, hrefFor }: { page: number; totalPages: number; hrefFor: (page: number) => string }) {
  if (totalPages <= 1) return null;
  // At most five numbers, centred on the current page.
  const first = Math.max(1, Math.min(page - 2, totalPages - 4));
  const numbers = Array.from({ length: Math.min(5, totalPages) }, (_, index) => first + index);

  return (
    <nav className="mt-10 flex flex-wrap items-center justify-center gap-2" aria-label="Pages">
      {page > 1 ? (
        <Link href={hrefFor(page - 1)} rel="prev" className={linkClass}>
          <ChevronLeft className="size-4" /> Previous
        </Link>
      ) : null}
      {numbers.map((number) => (
        <Link
          key={number}
          href={hrefFor(number)}
          aria-label={`Page ${number}`}
          aria-current={number === page ? "page" : undefined}
          className={cn(linkClass, number === page && "border-primary bg-primary text-primary-foreground")}
        >
          {number}
        </Link>
      ))}
      {page < totalPages ? (
        <Link href={hrefFor(page + 1)} rel="next" className={linkClass}>
          Next <ChevronRight className="size-4" />
        </Link>
      ) : null}
    </nav>
  );
}
