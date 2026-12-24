import Link from "next/link";
import { FaFacebookF, FaInstagram, FaLinkedinIn, FaXTwitter } from "react-icons/fa6";
import { Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { NewsletterForm } from "@/components/layout/newsletter-form";

const quickLinks = [
  { label: "Home", href: "/" },
  { label: "Browse Listings", href: "/listings" },
  { label: "Categories", href: "/categories" },
  { label: "Start Selling", href: "/become-seller" },
];
const company = [
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "Terms & Conditions", href: "/terms" },
];
const socials = [
  { label: "X", href: "https://x.com", icon: FaXTwitter },
  { label: "Facebook", href: "https://facebook.com", icon: FaFacebookF },
  { label: "Instagram", href: "https://instagram.com", icon: FaInstagram },
  { label: "LinkedIn", href: "https://linkedin.com", icon: FaLinkedinIn },
];

export function Footer() {
  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <Logo tone="light" />
          <p className="max-w-xs text-sm text-white/70">
            A trusted community marketplace to buy and sell pre-owned goods, with verified sellers, moderated listings and
            secure payments.
          </p>
          <div className="flex gap-2">
            {socials.map(({ label, href, icon: Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="flex size-9 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-accent hover:text-accent-foreground"
              >
                <Icon className="size-4" />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white/60">Quick links</h2>
          <ul className="space-y-2 text-sm">
            {quickLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-white/80 hover:text-accent">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white/60">Company</h2>
          <ul className="space-y-2 text-sm">
            {company.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-white/80 hover:text-accent">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <ul className="mt-6 space-y-2 text-sm text-white/80">
            <li className="flex items-center gap-2">
              <Mail className="size-4 text-accent" /> support@bechedaw.com
            </li>
            <li className="flex items-center gap-2">
              <Phone className="size-4 text-accent" /> +880 1700-000000
            </li>
            <li className="flex items-center gap-2">
              <MapPin className="size-4 text-accent" /> Dhaka, Bangladesh
            </li>
          </ul>
        </div>

        <div>
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white/60">Newsletter</h2>
          <p className="mb-3 text-sm text-white/70">New listings and marketplace tips, straight to your inbox.</p>
          <NewsletterForm />
        </div>
      </div>
      <div className="border-t border-white/10 px-4 py-5 text-xs text-white/60 sm:text-center">
        &copy; {new Date().getFullYear()} Bechedaw.com. All rights reserved.
      </div>
    </footer>
  );
}