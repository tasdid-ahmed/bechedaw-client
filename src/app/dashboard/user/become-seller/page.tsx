import { PageHeader } from "@/components/dashboard/page-header";
import { SellerApplicationPanel } from "@/components/seller/seller-application-panel";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Become a Seller" };

export default async function BecomeSellerPage() {
  await requireRole("user");
  return (
    <>
      <PageHeader title="Become a seller" description="Apply to sell on Bechedaw.com. An admin reviews every application." />
      <SellerApplicationPanel role="user" />
    </>
  );
}