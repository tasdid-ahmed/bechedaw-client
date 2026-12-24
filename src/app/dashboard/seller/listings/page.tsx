import { PageHeader } from "@/components/dashboard/page-header";
import { MyListingsPanel } from "@/components/seller/my-listings-panel";
import { requireApprovedSeller } from "@/lib/session";

export const metadata = { title: "My Listings" };

export default async function MyListingsPage() {
  await requireApprovedSeller();
  return (
    <>
      <PageHeader title="My listings" description="Everything you are selling, and where each item stands." />
      <MyListingsPanel />
    </>
  );
}
