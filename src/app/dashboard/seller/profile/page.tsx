import { PageHeader } from "@/components/dashboard/page-header";
import { ProfileForm } from "@/components/profile/profile-form";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Profile" };

export default async function SellerProfilePage() {
  await requireRole("seller");
  return (
    <>
      <PageHeader title="Profile" description="Your contact details and what buyers see about your business." />
      <ProfileForm />
    </>
  );
}
