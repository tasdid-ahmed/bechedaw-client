import type { Metadata } from "next";
import { Tag } from "lucide-react";
import { CategoryCard } from "@/components/categories/category-card";
import { PublicPageHeader } from "@/components/layout/public-page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { getCategories } from "@/lib/public-api";

export const metadata: Metadata = {
  title: "Categories",
  description: "Find pre-owned electronics, phones, furniture, vehicles, books, fashion and more.",
};

export default async function CategoriesPage() {
  const categories = await getCategories();
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <PublicPageHeader title="Categories" description="Pick a category to see what people are selling in it." />
      {categories.length === 0 ? (
        <EmptyState icon={Tag} title="No categories yet" message="Categories appear here once our team adds them." />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <li key={category.id}>
              <CategoryCard category={category} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
