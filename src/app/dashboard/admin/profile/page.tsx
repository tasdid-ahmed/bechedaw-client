import { PageHeader } from "@/components/dashboard/page-header";
import { ProfileForm } from "@/components/profile/profile-form";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Profile" };

export default async function AdminProfilePage() {
  await requireRole("admin");
  return (
    <>
      <PageHeader title="Profile" description="Your name, photo and contact details." />
      <ProfileForm />
    </>
  );
}
