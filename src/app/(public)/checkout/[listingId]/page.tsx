import Link from "next/link";
import { notFound } from "next/navigation";
import { CircleAlert, ShieldCheck } from "lucide-react";
import { CheckoutForm } from "@/components/checkout/checkout-form";
import { StatusPage } from "@/components/layout/status-page";
import { ConditionBadge } from "@/components/listings/condition-badge";
import { ListingImage } from "@/components/listings/listing-image";
import { Button } from "@/components/ui/button";
import { formatBDT } from "@/lib/format";
import { getListingForCheckout } from "@/lib/public-api";
import { requireUser } from "@/lib/session";

export const metadata = { title: "Checkout", robots: { index: false } };

export default async function CheckoutPage({ params }: { params: Promise<{ listingId: string }> }) {
  const listing = await getListingForCheckout((await params).listingId);
  if (!listing) notFound();
  const user = await requireUser(`/checkout/${listing.id}`);

  const blocked =
    user.role === "admin"
      ? "Admin accounts manage orders and cannot buy. Log in with a buyer account."
      : listing.seller?.id === user.id
        ? "This is your own listing, so you cannot buy it."
        : listing.status === "sold"
          ? "This item is already sold."
          : null;
  if (blocked) {
    return (
      <StatusPage as="div" icon={CircleAlert} title="You cannot buy this item" message={blocked}>
        <Button asChild>
          <Link href="/listings">Browse listings</Link>
        </Button>
      </StatusPage>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="text-3xl font-bold md:text-4xl">Checkout</h1>
      <div className="mt-8 grid items-start gap-8 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-12">
        <section>
          <h2 className="mb-4 text-xl font-semibold">Where should we send it?</h2>
          <CheckoutForm listingId={listing.id} price={listing.price} contact={{ name: user.name, phone: user.phone, address: user.address }} />
        </section>

        <aside className="order-first rounded-xl border bg-card p-5 md:order-last" aria-label="Your order">
          <div className="flex gap-4 md:block">
            <div className="relative aspect-square w-24 shrink-0 overflow-hidden rounded-lg bg-muted md:aspect-4/3 md:w-full">
              <ListingImage src={listing.images[0]} alt="" fill sizes="(min-width: 768px) 380px, 96px" className="object-cover" />
            </div>
            <div className="min-w-0 md:mt-4">
              <h2 className="line-clamp-2 font-semibold break-words">{listing.title}</h2>
              <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                <ConditionBadge condition={listing.condition} />
                {listing.seller ? <span>Sold by {listing.seller.name}</span> : null}
              </p>
            </div>
          </div>
          <p className="mt-5 flex items-baseline justify-between border-t pt-4">
            <span className="font-semibold">Total</span>
            <span className="font-heading text-2xl font-bold">{formatBDT(listing.price)}</span>
          </p>
          <p className="mt-4 flex gap-2.5 rounded-lg bg-secondary p-3 text-sm">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-ring" />
            You pay by card on Stripe&apos;s secure page. The item is reserved for you for 30 minutes.
          </p>
        </aside>
      </div>
    </div>
  );
}
