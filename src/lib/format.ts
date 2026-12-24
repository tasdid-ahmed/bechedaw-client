export const getInitials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join("") || "U";

export const formatBDT = (amount: number) =>
  new Intl.NumberFormat("en-BD", { style: "currency", currency: "BDT", maximumFractionDigits: 0 }).format(amount);

export const formatDate = (value: string | Date) =>
  new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(value));

/** "2026-12" as "December 2026", or "Dec" when short. */
export const formatMonth = (month: string, length: "long" | "short" = "long") =>
  new Intl.DateTimeFormat("en-US", { month: length, ...(length === "long" ? { year: "numeric" } : {}), timeZone: "UTC" }).format(
    new Date(`${month}-01T00:00:00Z`),
  );

export const formatDateTime = (value: string | Date) =>
  new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true }).format(new Date(value));

export const formatTime = (value: string | Date) =>
  new Intl.DateTimeFormat("en-GB", { hour: "numeric", minute: "2-digit", hour12: true }).format(new Date(value));
