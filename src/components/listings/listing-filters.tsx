"use client";

import { useId, useOptimistic, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { CONDITION_LABELS, LISTING_CONDITIONS, type ListingCondition } from "@/lib/constants";
import { formatBDT } from "@/lib/format";
import { LISTING_SORTS, listingsHref, type ListingFilters, type ListingSort } from "@/lib/listing-filters";
import { cn } from "@/lib/utils";
import type { Category } from "@/types";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

type Update = (changes: Partial<ListingFilters>) => void;

/** A text filter that is applied on Enter or when the field loses focus, not on every key press. */
function TextFilter({
  value,
  onCommit,
  digitsOnly,
  ...props
}: { value: string; onCommit: (value: string) => void; digitsOnly?: boolean } & Omit<
  React.ComponentProps<typeof Input>,
  "value" | "onChange" | "onBlur" | "onKeyDown"
>) {
  const [text, setText] = useState(value);
  const [applied, setApplied] = useState(value);
  // The filter changed somewhere else (a chip was removed, the back button), so show the new value.
  if (value !== applied) {
    setApplied(value);
    setText(value);
  }

  function commit() {
    const next = text.trim();
    if (next !== value) onCommit(next);
  }

  return (
    <Input
      {...props}
      value={text}
      inputMode={digitsOnly ? "numeric" : undefined}
      maxLength={digitsOnly ? 9 : 60}
      onChange={(event) => setText(digitsOnly ? event.target.value.replace(/\D/g, "") : event.target.value)}
      onBlur={commit}
      onKeyDown={(event) => {
        if (event.key === "Enter") commit();
      }}
    />
  );
}

function FilterFields({
  filters,
  categories,
  fixedCategory,
  update,
}: {
  filters: ListingFilters;
  categories: Category[];
  fixedCategory: boolean;
  update: Update;
}) {
  const id = useId();
  const wrongRange = filters.minPrice && filters.maxPrice && Number(filters.minPrice) > Number(filters.maxPrice);

  function toggleCondition(condition: ListingCondition, checked: boolean) {
    update({ conditions: LISTING_CONDITIONS.filter((item) => (item === condition ? checked : filters.conditions.includes(item))) });
  }

  return (
    <div className="space-y-6">
      {fixedCategory ? null : (
        <div className="space-y-2">
          <Label htmlFor={`${id}-category`}>Category</Label>
          <select
            id={`${id}-category`}
            value={filters.category}
            onChange={(event) => update({ category: event.target.value })}
            className="h-9 w-full rounded-lg border border-input bg-card px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <option value="">All categories</option>
            {categories.map((category) => (
              <option key={category.id} value={category.slug}>
                {category.name} ({category.listingCount})
              </option>
            ))}
          </select>
        </div>
      )}

      <fieldset>
        <legend className="text-sm font-medium">Price in BDT</legend>
        <div className="mt-2 flex items-center gap-2">
          <TextFilter
            value={filters.minPrice}
            onCommit={(minPrice) => update({ minPrice })}
            digitsOnly
            placeholder="Min"
            aria-label="Lowest price"
            className="h-9 bg-card"
          />
          <span className="text-sm text-muted-foreground">to</span>
          <TextFilter
            value={filters.maxPrice}
            onCommit={(maxPrice) => update({ maxPrice })}
            digitsOnly
            placeholder="Max"
            aria-label="Highest price"
            className="h-9 bg-card"
          />
        </div>
        {wrongRange ? <p className="mt-2 text-sm text-destructive">The lowest price is above the highest.</p> : null}
      </fieldset>

      <fieldset>
        <legend className="text-sm font-medium">Condition</legend>
        <div className="mt-3 space-y-3">
          {LISTING_CONDITIONS.map((condition) => (
            <div key={condition} className="flex items-center gap-2.5">
              <Checkbox
                id={`${id}-${condition}`}
                checked={filters.conditions.includes(condition)}
                onCheckedChange={(checked) => toggleCondition(condition, checked === true)}
                className="bg-card"
              />
              <Label htmlFor={`${id}-${condition}`} className="font-normal">
                {CONDITION_LABELS[condition]}
              </Label>
            </div>
          ))}
        </div>
      </fieldset>

      <div className="space-y-2">
        <Label htmlFor={`${id}-location`}>Location</Label>
        <TextFilter
          id={`${id}-location`}
          value={filters.location}
          onCommit={(location) => update({ location })}
          placeholder="e.g. Dhaka"
          className="h-9 bg-card"
        />
      </div>
    </div>
  );
}

function activeFilters(filters: ListingFilters, categories: Category[], fixedCategory: boolean) {
  const chips: { label: string; clear: Partial<ListingFilters> }[] = [];
  if (filters.q) chips.push({ label: `"${filters.q}"`, clear: { q: "" } });
  if (filters.category && !fixedCategory) {
    const name = categories.find((category) => category.slug === filters.category)?.name ?? filters.category;
    chips.push({ label: name, clear: { category: "" } });
  }
  if (filters.minPrice) chips.push({ label: `From ${formatBDT(Number(filters.minPrice))}`, clear: { minPrice: "" } });
  if (filters.maxPrice) chips.push({ label: `Up to ${formatBDT(Number(filters.maxPrice))}`, clear: { maxPrice: "" } });
  for (const condition of filters.conditions) {
    chips.push({
      label: CONDITION_LABELS[condition],
      clear: { conditions: filters.conditions.filter((item) => item !== condition) },
    });
  }
  if (filters.location) chips.push({ label: `In ${filters.location}`, clear: { location: "" } });
  return chips;
}

/** Search, filters and sorting around the results. The address bar is the single source of truth. */
export function ListingFiltersLayout({
  filters: savedFilters,
  categories,
  fixedCategory = false,
  children,
}: {
  filters: ListingFilters;
  categories: Category[];
  fixedCategory?: boolean;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  // Controls react at once, while the new results are still on their way.
  const [filters, showFilters] = useOptimistic(savedFilters);
  const chips = activeFilters(filters, categories, fixedCategory);

  const update: Update = (changes) => {
    const next = { ...filters, ...changes, page: 1 };
    startTransition(() => {
      showFilters(next);
      router.push(listingsHref(next, fixedCategory), { scroll: false });
    });
  };
  const clearAll = () => update({ q: "", ...(fixedCategory ? {} : { category: "" }), minPrice: "", maxPrice: "", conditions: [], location: "" });
  const fields = <FilterFields filters={filters} categories={categories} fixedCategory={fixedCategory} update={update} />;

  return (
    <div className="grid gap-8 lg:grid-cols-[15rem_minmax(0,1fr)]">
      <aside className="hidden lg:block" aria-label="Filters">
        {fields}
      </aside>

      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-0 flex-1 basis-60">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <TextFilter
              type="search"
              enterKeyHint="search"
              value={filters.q}
              onCommit={(q) => update({ q })}
              placeholder="Search titles and descriptions"
              aria-label="Search listings"
              className="h-10 bg-card pl-9"
            />
          </div>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" className="h-10 bg-card px-3.5 lg:hidden">
                <SlidersHorizontal className="size-4" /> Filters
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-80 gap-0">
              <SheetHeader className="border-b">
                <SheetTitle>Filters</SheetTitle>
                <SheetDescription>Results update as you choose.</SheetDescription>
              </SheetHeader>
              <div className="flex-1 overflow-y-auto p-4">{fields}</div>
              <SheetFooter className="border-t">
                <SheetClose asChild>
                  <Button className="h-10">Show results</Button>
                </SheetClose>
              </SheetFooter>
            </SheetContent>
          </Sheet>
          <select
            value={filters.sort}
            onChange={(event) => update({ sort: event.target.value as ListingSort })}
            aria-label="Sort listings"
            className="h-10 rounded-lg border border-input bg-card px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {Object.entries(LISTING_SORTS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        {chips.length > 0 ? (
          <ul className="mt-4 flex flex-wrap items-center gap-2" aria-label="Active filters">
            {chips.map((chip) => (
              <li key={chip.label}>
                <button
                  type="button"
                  onClick={() => update(chip.clear)}
                  aria-label={`Remove filter ${chip.label}`}
                  className="flex h-8 max-w-60 items-center gap-1.5 rounded-full bg-secondary px-3 text-sm outline-none hover:bg-primary hover:text-primary-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <span className="truncate">{chip.label}</span>
                  <X className="size-3.5 shrink-0" />
                </button>
              </li>
            ))}
            <li>
              <Button variant="link" size="sm" onClick={clearAll}>
                Clear all
              </Button>
            </li>
          </ul>
        ) : null}

        <div className={cn("mt-5 transition-opacity", pending && "opacity-60")} aria-busy={pending}>
          {children}
        </div>
      </div>
    </div>
  );
}
