import { PageHeader } from "@/components/dashboard/page-header";
import { ProfileForm } from "@/components/profile/profile-form";
import { requireBuyer } from "@/lib/session";

export const metadata = { title: "Profile" };

export default async function ProfilePage() {
  await requireBuyer();
  return (
    <>
      <PageHeader title="Profile" description="Your name, photo and contact details." />
      <ProfileForm />
    </>
  );
}
