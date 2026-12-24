import { PageHeader } from "@/components/dashboard/page-header";
import { WishlistPanel } from "@/components/wishlist/wishlist-panel";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Wishlist" };

export default async function SellerWishlistPage() {
  const user = await requireRole("seller");
  return (
    <>
      <PageHeader title="Wishlist" description="Items you saved for later." />
      <WishlistPanel role={user.role} />
    </>
  );
}
