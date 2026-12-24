import type { Metadata } from "next";
import Link from "next/link";
import { VerifiedStamp } from "@/components/brand/verified-stamp";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "About Us",
  description: "Why Bechedaw.com exists, and how we check sellers and listings before anything goes live.",
};

const checks = [
  { title: "We check the seller", text: "New sellers tell us about themselves and send an ID document. They cannot list anything until our team approves them." },
  { title: "We check the item", text: "Every new listing, and every edit to one, is reviewed by a person. If something is unclear, it goes back with a reason." },
  { title: "We check the payment", text: "Payments are made online and confirmed on our side before an order moves forward. Both sides can follow each step." },
  { title: "Buyers have the last word", text: "After delivery, the buyer can rate the seller. Nobody can review something they did not buy." },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-14">
      <div className="grid items-center gap-10 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <h1 className="max-w-2xl text-4xl leading-tight font-bold text-balance md:text-5xl">
            Our name means &ldquo;just sell it&rdquo;
          </h1>
          <div className="mt-6 max-w-2xl space-y-4 text-lg text-muted-foreground">
            <p>
              In Bangla, <span lang="bn">বেচে দাও</span> (beche dao) is what a friend says about the phone in your drawer or the
              desk nobody uses. It is good advice, but selling to strangers online has never been easy.
            </p>
            <p>
              Social media groups have no checks. Buyers cannot tell who is honest, sellers get endless messages, and payments
              depend on trust alone. We built Bechedaw.com to take that risk out for both sides.
            </p>
          </div>
        </div>
        <VerifiedStamp className="mx-auto hidden size-64 rotate-12 text-ring lg:block" />
      </div>

      <section className="mt-16">
        <h2 className="text-3xl font-bold">What we do differently</h2>
        <dl className="mt-6 grid gap-x-12 gap-y-8 border-t pt-8 md:grid-cols-2">
          {checks.map((check) => (
            <div key={check.title}>
              <dt className="font-heading text-lg font-semibold">{check.title}</dt>
              <dd className="mt-1.5 text-muted-foreground">{check.text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-16 max-w-2xl">
        <h2 className="text-3xl font-bold">Why pre-owned?</h2>
        <p className="mt-3 text-muted-foreground">
          Most things outlive our need for them. Passing them on saves the buyer money, gives the seller some back and keeps
          useful items out of the bin.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild className="h-11 px-5">
            <Link href="/listings">Explore Listings</Link>
          </Button>
          <Button asChild variant="outline" className="h-11 bg-card px-5">
            <Link href="/become-seller">Start Selling</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
