"use client";

import { createContext, useContext, useState } from "react";
import { apiFetch } from "@/lib/api";
import { useApiQuery } from "@/hooks/use-api-query";
import type { Role } from "@/lib/constants";
import type { ApiOne } from "@/types";

type Wishlist = {
  role: Role | null;
  isSaved: (listingId: string) => boolean;
  /** Changes the heart at once and puts it back when the server refuses. */
  setSaved: (listingId: string, saved: boolean) => Promise<void>;
};

const WishlistContext = createContext<Wishlist | null>(null);
export const useWishlist = () => useContext(WishlistContext);

/** Loads the saved listing ids once, so every heart on the page knows its state. */
export function WishlistProvider({ role, children }: { role: Role | null; children: React.ReactNode }) {
  const { data } = useApiQuery<ApiOne<string[]>>(role === "user" || role === "seller" ? "/wishlist/ids" : null);
  const [changes, setChanges] = useState<Record<string, boolean>>({});

  const isSaved = (listingId: string) => changes[listingId] ?? data?.data.includes(listingId) ?? false;

  async function setSaved(listingId: string, saved: boolean) {
    setChanges((current) => ({ ...current, [listingId]: saved }));
    try {
      await apiFetch(`/wishlist/${listingId}`, { method: saved ? "POST" : "DELETE" });
    } catch (error) {
      setChanges((current) => ({ ...current, [listingId]: !saved }));
      throw error;
    }
  }

  return <WishlistContext value={{ role, isSaved, setSaved }}>{children}</WishlistContext>;
}
