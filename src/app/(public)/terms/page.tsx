import type { Metadata } from "next";
import Link from "next/link";
import { PublicPageHeader } from "@/components/layout/public-page-header";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "The rules for buying and selling on Bechedaw.com.",
};

const sections = [
  {
    title: "Your account",
    points: [
      "Give correct details when you register and keep your password to yourself.",
      "You are responsible for what happens in your account.",
      "We may ban an account that breaks these terms. A banned account cannot log in, and its listings are hidden.",
    ],
  },
  {
    title: "Selling",
    points: [
      "You must be an approved seller before you can list an item.",
      "Only list items that you own and are allowed to sell. Stolen, fake, dangerous or illegal items are not allowed.",
      "Use real photos, and describe the condition and any faults honestly.",
      "Our team reviews new and edited listings. We may reject or remove a listing, and we will tell you why.",
    ],
  },
  {
    title: "Buying",
    points: [
      "Read the description and check the photos before you buy. Most items are pre-owned and may show signs of use.",
      "Each listing is for a single item. An order is confirmed once your payment is verified.",
      "Mark the order as delivered only after you have the item.",
    ],
  },
  {
    title: "Payments and refunds",
    points: [
      "Pay through Bechedaw.com only. We cannot help with payments made outside the site.",
      "Card details are handled by our payment provider and never stored by us.",
      "You can ask for a refund before the order is delivered. Our team reviews every request.",
    ],
  },
  {
    title: "Reviews",
    points: [
      "Buyers can review an order once it is delivered, one review for each order.",
      "Write about your own experience. We remove reviews that are abusive or fake.",
    ],
  },
  {
    title: "Your information",
    points: [
      "We use your details to run your account, check sellers and process orders.",
      "Your email, phone number and ID document are never shown on public pages.",
    ],
  },
];

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <PublicPageHeader title="Terms & Conditions" description="The rules that keep buying and selling here fair. Last updated in December 2026." />
      <ol className="max-w-3xl list-none space-y-8">
        {sections.map((section, index) => (
          <li key={section.title}>
            <h2 className="text-xl font-semibold">
              {index + 1}. {section.title}
            </h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-muted-foreground marker:text-ring">
              {section.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
      <p className="mt-10 text-muted-foreground">
        Something unclear?{" "}
        <Link href="/contact" className="text-foreground underline underline-offset-4 hover:text-ring">
          Contact us
        </Link>
        .
      </p>
    </div>
  );
}
