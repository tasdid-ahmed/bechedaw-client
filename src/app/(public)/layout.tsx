import { Assistant } from "@/components/ai/assistant";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { WishlistProvider } from "@/components/wishlist/wishlist-provider";
import { getCurrentUser } from "@/lib/session";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  return (
    <div className="flex min-h-screen flex-col">
      {/* Hidden on paper, so a printed receipt shows only the receipt. */}
      <div className="contents print:hidden">
        <Navbar />
      </div>
      {/* The key starts a fresh wishlist when someone logs in or out. */}
      <WishlistProvider key={user?.id ?? "guest"} role={user?.role ?? null}>
        <main className="flex-1">{children}</main>
      </WishlistProvider>
      <div className="contents print:hidden">
        <Footer />
        <Assistant />
      </div>
    </div>
  );
}