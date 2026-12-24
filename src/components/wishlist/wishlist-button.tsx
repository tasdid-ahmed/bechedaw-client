"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { useWishlist } from "@/components/wishlist/wishlist-provider";
import { cn } from "@/lib/utils";

type Props = {
  listingId: string;
  title: string;
  /** A sold item cannot be saved any more, only taken off the wishlist. */
  sold?: boolean;
  onChanged?: () => void;
  className?: string;
};

export function WishlistButton({ listingId, title, sold, onChanged, className }: Props) {
  const router = useRouter();
  const wishlist = useWishlist();
  const [busy, setBusy] = useState(false);

  // Admins cannot buy, so they have no wishlist.
  if (!wishlist || wishlist.role === "admin") return null;
  const { role, isSaved, setSaved } = wishlist;
  const saved = isSaved(listingId);
  if (sold && !saved) return null;

  async function toggle() {
    if (!role) {
      toast.info("Log in to save items to your wishlist");
      router.push(`/login?callbackUrl=${encodeURIComponent(window.location.pathname + window.location.search)}`);
      return;
    }
    setBusy(true);
    try {
      await setSaved(listingId, !saved);
      toast.success(saved ? "Removed from your wishlist" : "Saved to your wishlist");
      onChanged?.();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update your wishlist");
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={busy}
      aria-pressed={saved}
      aria-label={`Save ${title} to wishlist`}
      title={saved ? "Remove from wishlist" : "Save to wishlist"}
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-full border bg-card text-primary outline-none transition-colors hover:border-[#f2664f] hover:text-[#f2664f] focus-visible:ring-3 focus-visible:ring-ring/50",
        saved && "border-[#f2664f] text-[#f2664f]",
        className,
      )}
    >
      <Heart className={cn("size-5", saved && "fill-current")} />
    </button>
  );
}
