import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";
import { ContactForm } from "@/components/layout/contact-form";
import { PublicPageHeader } from "@/components/layout/public-page-header";

export const metadata: Metadata = {
  title: "Contact",
  description: "Questions about a listing, an order or your seller account? Get in touch with Bechedaw.com.",
};

const details = [
  { icon: Mail, label: "Email", value: "support@bechedaw.com", href: "mailto:support@bechedaw.com" },
  { icon: Phone, label: "Phone", value: "+880 1700-000000", href: "tel:+8801700000000" },
  { icon: MapPin, label: "Office", value: "Dhaka, Bangladesh" },
];

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <PublicPageHeader title="Contact us" description="Questions about a listing, an order or your seller account? Write to us." />
      <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr]">
        <ContactForm />
        <ul className="h-fit divide-y rounded-xl bg-secondary px-5">
          {details.map(({ icon: Icon, label, value, href }) => (
            <li key={label} className="flex items-center gap-4 py-5">
              <Icon className="size-5 shrink-0 text-ring" />
              <div>
                <p className="text-sm text-muted-foreground">{label}</p>
                {href ? (
                  <a href={href} className="font-medium underline-offset-4 hover:underline">
                    {value}
                  </a>
                ) : (
                  <p className="font-medium">{value}</p>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
