import { PageHeader } from "@/components/dashboard/page-header";
import { ListingEditor } from "@/components/listings/listing-editor";
import { requireApprovedSeller } from "@/lib/session";

export const metadata = { title: "Create Listing" };

export default async function CreateListingPage() {
  await requireApprovedSeller();
  return (
    <>
      <PageHeader title="Create a listing" description="An admin reviews every listing before it goes live." />
      <ListingEditor />
    </>
  );
}
