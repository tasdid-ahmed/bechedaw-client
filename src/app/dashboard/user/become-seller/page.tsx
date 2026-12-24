import { PageHeader } from "@/components/dashboard/page-header";
import { SellerApplicationPanel } from "@/components/seller/seller-application-panel";
import { requireBuyer } from "@/lib/session";

export const metadata = { title: "Become a Seller" };

export default async function BecomeSellerPage() {
  await requireBuyer();
  return (
    <>
      <PageHeader title="Become a seller" description="Apply to sell on Bechedaw.com. An admin reviews every application." />
      <SellerApplicationPanel role="user" />
    </>
  );
}