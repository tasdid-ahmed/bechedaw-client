import { PageHeader } from "@/components/dashboard/page-header";
import { WishlistPanel } from "@/components/wishlist/wishlist-panel";
import { requireBuyer } from "@/lib/session";

export const metadata = { title: "Wishlist" };

export default async function WishlistPage() {
  const user = await requireBuyer();
  return (
    <>
      <PageHeader title="Wishlist" description="Items you saved for later." />
      <WishlistPanel role={user.role} />
    </>
  );
}
