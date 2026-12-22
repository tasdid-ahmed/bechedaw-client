import { OverviewPlaceholder } from "@/components/dashboard/overview-placeholder";
import { PageHeader } from "@/components/dashboard/page-header";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Dashboard" };

export default async function UserOverviewPage() {
  const user = await requireRole("user");
  return (
    <>
      <PageHeader title={`Welcome, ${user.name.split(" ")[0]}`} description="Your orders, wishlist and reviews at a glance." />
      <OverviewPlaceholder items={["Total orders", "Total spent", "Wishlist", "Reviews"]} />
    </>
  );
}