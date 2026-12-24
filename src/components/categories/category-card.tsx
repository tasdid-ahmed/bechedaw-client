import Link from "next/link";
import {
  Bike,
  BookOpen,
  Dumbbell,
  Laptop,
  Refrigerator,
  Shirt,
  Smartphone,
  Sofa,
  Tag,
  type LucideIcon,
} from "lucide-react";
import type { Category } from "@/types";
import { ListingThumb } from "@/components/listings/listing-thumb";

const icons: Record<string, LucideIcon> = {
  electronics: Laptop,
  "mobile-phones": Smartphone,
  furniture: Sofa,
  vehicles: Bike,
  books: BookOpen,
  fashion: Shirt,
  "home-appliances": Refrigerator,
  "sports-and-fitness": Dumbbell,
};

export const listingCountText = (count: number) => `${count} ${count === 1 ? "listing" : "listings"}`;

export function CategoryCard({ category }: { category: Category }) {
  const Icon = icons[category.slug] ?? Tag;
  return (
    <Link
      href={`/categories/${category.slug}`}
      className="group flex h-full items-center gap-4 rounded-xl border bg-card p-4 transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground"
    >
      {category.image ? (
        <ListingThumb src={category.image} />
      ) : (
        <span className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-secondary text-ring transition-colors group-hover:bg-white/10 group-hover:text-accent">
          <Icon className="size-6" />
        </span>
      )}
      <span className="min-w-0">
        <span className="block truncate font-heading font-semibold">{category.name}</span>
        <span className="block text-sm text-muted-foreground transition-colors group-hover:text-white/70">
          {listingCountText(category.listingCount)}
        </span>
      </span>
    </Link>
  );
}
