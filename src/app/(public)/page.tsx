import { Suspense } from "react";
import Link from "next/link";
import { Bot, ClipboardCheck, Package, ShieldCheck, Star, UserCheck } from "lucide-react";
import { VerifiedStamp } from "@/components/brand/verified-stamp";
import { CategoryCard } from "@/components/categories/category-card";
import { HangingItems } from "@/components/home/hanging-items";
import { HowItWorks } from "@/components/home/how-it-works";
import { Testimonials } from "@/components/home/testimonials";
import { ListingGrid, ListingGridSkeleton } from "@/components/listings/listing-card";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getCategories, getFeaturedListings, getTestimonials } from "@/lib/public-api";

const benefits = [
  { icon: UserCheck, title: "Verified Sellers", text: "Every seller sends an ID document. Our team approves them before they can list anything." },
  { icon: ClipboardCheck, title: "Moderated Listings", text: "We look at the photos, description and price of each item before it goes live." },
  { icon: ShieldCheck, title: "Secure Payments", text: "You pay online, never by a risky manual transfer, and we check each payment on our side." },
  { icon: Star, title: "Community Reviews", text: "Only people who received their item can review it, so ratings come from real sales." },
  { icon: Bot, title: "AI Shopping Assistant", text: "Say what you need and your budget. It suggests items that are really for sale here." },
];

const wrap = "mx-auto max-w-7xl px-4";

async function HeroItems() {
  // The hero still works without its items, so a failed request must not take the page down.
  const listings = await getFeaturedListings().catch(() => []);
  return listings.length > 0 ? <HangingItems listings={listings} /> : null;
}

async function FeaturedListings() {
  const listings = await getFeaturedListings().catch(() => null);
  if (!listings) return <EmptyState icon={Package} title="Listings could not load" message="Refresh the page to try again." />;
  if (listings.length === 0) {
    return <EmptyState icon={Package} title="No featured listings yet" message="Browse all listings to see what is for sale today." />;
  }
  return <ListingGrid listings={listings} showFeatured={false} />;
}

async function PopularCategories() {
  const categories = await getCategories().catch(() => null);
  if (!categories) return <EmptyState icon={Package} title="Categories could not load" message="Refresh the page to try again." />;
  const popular = categories.filter((category) => category.listingCount > 0).sort((a, b) => b.listingCount - a.listingCount);
  if (popular.length === 0) {
    return <EmptyState icon={Package} title="Nothing for sale yet" message="Categories appear here as soon as items are listed." />;
  }
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {popular.slice(0, 8).map((category) => (
        <li key={category.id}>
          <CategoryCard category={category} />
        </li>
      ))}
    </ul>
  );
}

function SectionHeading({ title, text, href, linkText }: { title: string; text: string; href?: string; linkText?: string }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-xl">
        <h2 className="text-3xl font-bold md:text-4xl">{title}</h2>
        <p className="mt-2 text-muted-foreground">{text}</p>
      </div>
      {href ? (
        <Button asChild variant="outline" className="h-10 bg-card px-4">
          <Link href={href}>{linkText}</Link>
        </Button>
      ) : null}
    </div>
  );
}

/** Shown only once there are good reviews to show. */
async function BuyerTestimonials() {
  const reviews = await getTestimonials().catch(() => []);
  if (reviews.length === 0) return null;
  return (
    <section className={`${wrap} pt-16 md:pt-20`}>
      <SectionHeading title="What buyers say" text="From people who bought here and received their item." />
      <Testimonials reviews={reviews} />
    </section>
  );
}

export default function HomePage() {
  return (
    <>
      <section className="overflow-hidden bg-primary text-primary-foreground">
        <div className={`${wrap} grid gap-14 pt-14 pb-20 lg:min-h-[34rem] lg:grid-cols-[1.05fr_1fr] lg:gap-10 lg:pt-20`}>
          <div className="lg:pt-6">
            <h1 className="max-w-xl text-5xl leading-[1.02] font-extrabold text-balance sm:text-6xl xl:text-7xl">
              Good things deserve a second owner
            </h1>
            <p className="mt-6 max-w-md text-lg text-white/75">
              Bechedaw.com is a community marketplace for pre-owned goods. We verify every seller and check every listing, so
              you can buy and sell without the guesswork.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button asChild className="h-12 bg-accent px-6 text-base text-accent-foreground hover:bg-accent/85">
                <Link href="/become-seller">Start Selling</Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="h-12 border-white/35 bg-transparent px-6 text-base text-white hover:bg-white/10 hover:text-white"
              >
                <Link href="/listings">Explore Listings</Link>
              </Button>
            </div>
            <a href="#how-it-works" className="mt-6 inline-block text-sm text-white/75 underline underline-offset-4 hover:text-accent">
              See how it works
            </a>
          </div>
          <Suspense fallback={<div className="h-80" />}>
            <HeroItems />
          </Suspense>
        </div>
      </section>

      <section className={`${wrap} py-16 md:py-20`}>
        <SectionHeading
          title="Featured listings"
          text="Good finds picked by our team from what is for sale now."
          href="/listings"
          linkText="Browse all listings"
        />
        <Suspense fallback={<ListingGridSkeleton count={8} />}>
          <FeaturedListings />
        </Suspense>
      </section>

      <section className="bg-secondary py-16 md:py-20">
        <div className={wrap}>
          <SectionHeading
            title="Popular categories"
            text="The categories with the most items for sale right now."
            href="/categories"
            linkText="See all categories"
          />
          <Suspense
            fallback={
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-busy="true">
                {Array.from({ length: 8 }).map((_, index) => (
                  <Skeleton key={index} className="h-20 rounded-xl bg-card" />
                ))}
              </div>
            }
          >
            <PopularCategories />
          </Suspense>
        </div>
      </section>

      <section id="how-it-works" className={`${wrap} scroll-mt-16 py-16 md:py-20`}>
        <SectionHeading title="How Bechedaw.com works" text="Four steps from sign-up to a happy new owner." />
        <HowItWorks />
      </section>

      <section className="border-y bg-card py-16 md:py-20">
        <div className={`${wrap} grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-16`}>
          <div>
            <h2 className="text-3xl font-bold md:text-4xl">Why choose Bechedaw.com?</h2>
            <p className="mt-2 max-w-md text-muted-foreground">
              Buying from strangers in a social media group is a gamble. Here, someone has checked before you do.
            </p>
            <VerifiedStamp className="mt-10 hidden size-52 -rotate-12 text-ring lg:block" />
          </div>
          <ul className="divide-y">
            {benefits.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-4 py-5 first:pt-0 last:pb-0">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-secondary text-ring">
                  <Icon className="size-5" />
                </span>
                <div>
                  <h3 className="font-semibold">{title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Suspense>
        <BuyerTestimonials />
      </Suspense>

      <section className={`${wrap} py-16 md:py-20`}>
        <div className="flex flex-wrap items-center justify-between gap-8 rounded-3xl bg-primary px-6 py-12 text-primary-foreground md:px-12">
          <div className="max-w-xl">
            <h2 className="text-3xl font-bold md:text-4xl">Not using it any more? Sell it.</h2>
            <p className="mt-3 text-white/75">
              Take a few photos, set your price and send it to us. Once we approve it, buyers across Bangladesh can find it.
            </p>
          </div>
          <Button asChild className="h-12 bg-accent px-6 text-base text-accent-foreground hover:bg-accent/85">
            <Link href="/become-seller">Start Selling</Link>
          </Button>
        </div>
      </section>
    </>
  );
}
