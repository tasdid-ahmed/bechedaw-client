import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./auth";
import { ROLES, SELLER_STATUSES, type Role, type SellerStatus } from "./constants";

export type CurrentUser = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: Role;
  sellerStatus: SellerStatus | null;
  isBanned: boolean;
  phone: string | null;
  address: string | null;
};

async function readSession() {
  return auth.api.getSession({ headers: await headers() });
}

/** Read once per request (React cache), straight from Better Auth + the database. */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  // One retry: the database layer rebuilds a dead client between the two attempts.
  const session = await readSession().catch(() => readSession());
  if (!session) return null;

  const user = session.user as typeof session.user & {
    role?: string | null;
    sellerStatus?: string | null;
    isBanned?: boolean | null;
    phone?: string | null;
    address?: string | null;
  };
  const role = ROLES.find((r) => r === user.role) ?? "user";

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    image: user.image ?? null,
    role,
    sellerStatus: role === "seller" ? (SELLER_STATUSES.find((s) => s === user.sellerStatus) ?? null) : null,
    isBanned: user.isBanned === true,
    phone: user.phone ?? null,
    address: user.address ?? null,
  };
});

/** Logged in and not banned. Otherwise redirects. */
export async function requireUser(callbackUrl?: string): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) {
    redirect(callbackUrl ? `/login?callbackUrl=${encodeURIComponent(callbackUrl)}` : "/login");
  }
  if (user.isBanned) redirect("/banned");
  return user;
}

/** Wrong role -> the Unauthorized Access page (spec requirement). */
export async function requireRole(role: Role): Promise<CurrentUser> {
  const user = await requireUser();
  if (user.role !== role) redirect("/unauthorized");
  return user;
}

/** Buyer pages. A seller (e.g. a buyer who was just approved) goes to the seller dashboard, not to Unauthorized. */
export async function requireBuyer(): Promise<CurrentUser> {
  const user = await requireUser();
  if (user.role === "seller") redirect("/dashboard/seller");
  if (user.role !== "user") redirect("/unauthorized");
  return user;
}

/** Approved sellers only. Pending/rejected sellers go to their status page. */
export async function requireApprovedSeller(): Promise<CurrentUser> {
  const user = await requireRole("seller");
  if (user.sellerStatus !== "approved") redirect("/dashboard/seller");
  return user;
}