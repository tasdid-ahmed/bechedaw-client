import Link from "next/link";
import { cn } from "@/lib/utils";

type Props = {
  title: string;
  /** The page with the full list, when there is one. */
  link?: { href: string; label: string };
  className?: string;
  children: React.ReactNode;
};

/** One section of a dashboard overview. */
export function Panel({ title, link, className, children }: Props) {
  return (
    <section className={cn("min-w-0 rounded-xl border bg-card p-5", className)}>
      <div className="mb-4 flex items-baseline justify-between gap-4">
        <h2 className="text-lg font-semibold">{title}</h2>
        {link ? (
          <Link href={link.href} className="shrink-0 text-sm underline underline-offset-4 hover:text-ring">
            {link.label}
          </Link>
        ) : null}
      </div>
      {children}
    </section>
  );
}
