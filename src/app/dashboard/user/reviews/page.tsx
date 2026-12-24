import { PageHeader } from "@/components/dashboard/page-header";
import { MyReviewsPanel } from "@/components/reviews/my-reviews-panel";
import { requireBuyer } from "@/lib/session";

export const metadata = { title: "My reviews" };

export default async function MyReviewsPage() {
  await requireBuyer();
  return (
    <>
      <PageHeader title="My reviews" description="What you wrote about the sellers you bought from." />
      <MyReviewsPanel />
    </>
  );
}
