import Link from "next/link";
import { Store } from "lucide-react";
import { OverviewPlaceholder } from "@/components/dashboard/overview-placeholder";
import { PageHeader } from "@/components/dashboard/page-header";
import { Button } from "@/components/ui/button";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Dashboard" };

export default async function UserOverviewPage() {
  const user = await requireRole("user");
  return (
    <>
      <PageHeader title={`Welcome, ${user.name.split(" ")[0]}`} description="Your orders, wishlist and reviews at a glance." />
      <OverviewPlaceholder items={["Total orders", "Total spent", "Wishlist", "Reviews"]} />

      <div className="mt-6 flex flex-col gap-4 rounded-xl bg-primary p-6 text-primary-foreground sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-4">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
            <Store className="size-6" />
          </div>
          <div>
            <h2 className="text-lg font-semibold">Have items to sell?</h2>
            <p className="text-sm text-white/70">Apply to become a seller. An admin reviews every application.</p>
          </div>
        </div>
        <Button asChild className="bg-accent text-accent-foreground hover:bg-accent/90">
          <Link href="/dashboard/user/become-seller">Become a seller</Link>
        </Button>
      </div>
    </>
  );
}