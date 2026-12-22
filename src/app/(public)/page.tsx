import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <section className="bg-primary text-primary-foreground">
      <div className="mx-auto max-w-7xl px-4 py-24 text-center">
        <h1 className="mx-auto max-w-3xl text-4xl font-bold leading-tight md:text-6xl">
          Buy and sell pre-owned goods you can trust
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-white/70">
          Verified sellers, moderated listings and secure payments, all in one community marketplace.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button asChild size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90">
            <Link href="/register?role=seller">Start Selling</Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white">
            <Link href="/listings">Explore Listings</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}