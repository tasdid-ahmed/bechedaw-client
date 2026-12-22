import Link from "next/link";
import { cn } from "@/lib/utils";

export function LogoMark({ tone = "dark", className }: { tone?: "dark" | "light"; className?: string }) {
  const box = tone === "dark" ? "#0f1b2d" : "#c6f432";
  const bag = tone === "dark" ? "#c6f432" : "#0f1b2d";
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={cn("size-9 shrink-0", className)}>
      <rect width="32" height="32" rx="8" fill={box} />
      <path d="M9 12h14l-1.2 11a2 2 0 0 1-2 1.8h-7.6a2 2 0 0 1-2-1.8L9 12Z" fill={bag} />
      <path d="M12.5 12v-1.5a3.5 3.5 0 0 1 7 0V12" stroke={bag} strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ tone = "dark", className }: { tone?: "dark" | "light"; className?: string }) {
  return (
    <Link href="/" className={cn("flex items-center gap-2.5", className)} aria-label="Bechedaw.com home">
      <LogoMark tone={tone} />
      <span
        className={cn(
          "font-heading text-xl font-bold tracking-tight",
          tone === "dark" ? "text-foreground" : "text-white",
        )}
      >
        Bechedaw<span className={tone === "dark" ? "text-muted-foreground" : "text-white/60"}>.com</span>
      </span>
    </Link>
  );
}