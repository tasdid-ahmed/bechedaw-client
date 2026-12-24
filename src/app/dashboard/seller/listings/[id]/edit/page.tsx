import { PageHeader } from "@/components/dashboard/page-header";
import { ListingEditor } from "@/components/listings/listing-editor";
import { requireApprovedSeller } from "@/lib/session";

export const metadata = { title: "Edit Listing" };

export default async function EditListingPage({ params }: { params: Promise<{ id: string }> }) {
  await requireApprovedSeller();
  const { id } = await params;
  return (
    <>
      <PageHeader title="Edit listing" description="Saved changes go back to an admin for approval." />
      <ListingEditor listingId={encodeURIComponent(id)} />
    </>
  );
}
