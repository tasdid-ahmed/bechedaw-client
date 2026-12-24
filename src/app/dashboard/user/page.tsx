import Link from "next/link";
import { Store } from "lucide-react";
import { BuyerOverview } from "@/components/dashboard/buyer-overview";
import { PageHeader } from "@/components/dashboard/page-header";
import { RecentOrders } from "@/components/orders/recent-orders";
import { Button } from "@/components/ui/button";
import { requireBuyer } from "@/lib/session";

export const metadata = { title: "Dashboard" };

export default async function UserOverviewPage() {
  const user = await requireBuyer();
  return (
    <>
      <PageHeader title={`Welcome, ${user.name.split(" ")[0]}`} description="Your orders, spending and reviews at a glance." />
      <BuyerOverview />
      <RecentOrders
        endpoint="/orders/mine"
        listPath="/dashboard/user/orders"
        detailsPath="/dashboard/user/orders"
        emptyText="You have not bought anything yet. Your orders show up here."
      />

      <div className="mt-4 flex flex-col gap-4 rounded-xl bg-secondary p-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-4">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-card text-ring">
            <Store className="size-6" />
          </div>
          <div>
            <h2 className="text-lg font-semibold">Have items to sell?</h2>
            <p className="text-sm text-muted-foreground">Apply to become a seller. An admin reviews every application.</p>
          </div>
        </div>
        <Button asChild>
          <Link href="/dashboard/user/become-seller">Become a seller</Link>
        </Button>
      </div>
    </>
  );
}