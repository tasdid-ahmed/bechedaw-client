"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { apiFetch } from "@/lib/api";
import { CONDITION_LABELS, LISTING_CONDITIONS, MAX_LISTING_IMAGES } from "@/lib/constants";
import type { Category, ManagedListing } from "@/types";
import { ImageListUploader } from "@/components/shared/image-list-uploader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

// The server checks the same rules again (listing.validators.ts).
const schema = z.object({
  title: z.string().trim().min(5, "Title must be at least 5 characters").max(100, "Title must be 100 characters or fewer"),
  description: z
    .string()
    .trim()
    .min(20, "Description must be at least 20 characters")
    .max(2000, "Description must be 2,000 characters or fewer"),
  categoryId: z.string({ error: "Please choose a category" }).min(1, "Please choose a category"),
  condition: z.enum(LISTING_CONDITIONS, { error: "Please choose the condition" }),
  price: z
    .number({ error: "Enter the price in numbers" })
    .int("Price must be a whole number")
    .min(100, "The lowest price is BDT 100")
    .max(999_999, "The highest price is BDT 999,999"),
  location: z.string().trim().min(2, "Location is required").max(80, "Location must be 80 characters or fewer"),
  images: z.array(z.string()).min(1, "Add at least one image").max(MAX_LISTING_IMAGES),
});
type FormValues = z.infer<typeof schema>;

const LISTINGS_PAGE = "/dashboard/seller/listings";
const selectClass =
  "h-9 w-full rounded-lg border border-input bg-card px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive";

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </div>
  );
}

/** Creates a listing, or edits the given one. */
export function ListingForm({ categories, listing }: { categories: Category[]; listing?: ManagedListing }) {
  const router = useRouter();
  const [uploading, setUploading] = useState(false);
  const {
    control,
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: listing?.title ?? "",
      description: listing?.description ?? "",
      // A category that was deactivated since is not offered any more, so the seller has to pick a new one.
      categoryId: categories.some((category) => category.id === listing?.categoryId) ? listing?.categoryId : "",
      condition: listing?.condition,
      price: listing?.price,
      location: listing?.location ?? "",
      images: listing?.images ?? [],
    },
  });

  async function onSubmit(values: FormValues) {
    try {
      await apiFetch(listing ? `/seller/listings/${listing.id}` : "/seller/listings", {
        method: listing ? "PATCH" : "POST",
        body: JSON.stringify(values),
      });
      toast.success(listing ? "Changes saved and sent for approval" : "Listing submitted for approval");
      router.push(LISTINGS_PAGE);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save the listing");
    }
  }

  return (
    <form method="post" onSubmit={handleSubmit(onSubmit)} className="max-w-3xl space-y-5 rounded-xl border bg-card p-5 md:p-6" noValidate>
      <div className="space-y-2">
        <p className="text-sm font-medium">Images</p>
        <Controller
          control={control}
          name="images"
          render={({ field }) => (
            <ImageListUploader value={field.value} onChange={field.onChange} onUploadingChange={setUploading} />
          )}
        />
        {errors.images ? <p className="text-sm text-destructive">{errors.images.message}</p> : null}
      </div>

      <Field id="title" label="Title" error={errors.title?.message}>
        <Input id="title" placeholder="e.g. iPhone 13 128GB Midnight" aria-invalid={Boolean(errors.title)} {...register("title")} />
      </Field>

      <Field id="description" label="Description" error={errors.description?.message}>
        <Textarea
          id="description"
          rows={6}
          placeholder="How old is it? Any faults or marks? What is included?"
          aria-invalid={Boolean(errors.description)}
          {...register("description")}
        />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="categoryId" label="Category" error={errors.categoryId?.message}>
          <select id="categoryId" className={selectClass} aria-invalid={Boolean(errors.categoryId)} {...register("categoryId")}>
            <option value="">Choose a category</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </Field>

        <Field id="condition" label="Condition" error={errors.condition?.message}>
          <select id="condition" className={selectClass} aria-invalid={Boolean(errors.condition)} {...register("condition")}>
            <option value="">Choose the condition</option>
            {LISTING_CONDITIONS.map((condition) => (
              <option key={condition} value={condition}>
                {CONDITION_LABELS[condition]}
              </option>
            ))}
          </select>
        </Field>

        <Field id="price" label="Price (BDT)" error={errors.price?.message}>
          <Input
            id="price"
            inputMode="numeric"
            placeholder="e.g. 25000"
            aria-invalid={Boolean(errors.price)}
            {...register("price", {
              // Accepts "25,000" as well as "25000". An empty box becomes NaN, which the schema rejects.
              setValueAs: (value) => {
                const text = String(value ?? "").replace(/[,\s]/g, "");
                return text ? Number(text) : Number.NaN;
              },
            })}
          />
        </Field>

        <Field id="location" label="Location" error={errors.location?.message}>
          <Input id="location" placeholder="e.g. Dhanmondi, Dhaka" aria-invalid={Boolean(errors.location)} {...register("location")} />
        </Field>
      </div>

      <div className="flex flex-wrap gap-3 pt-1">
        <Button type="submit" disabled={isSubmitting || uploading}>
          {isSubmitting ? <LoaderCircle className="size-4 animate-spin" /> : null}
          {isSubmitting ? "Saving..." : listing ? "Save changes" : "Submit for approval"}
        </Button>
        <Button asChild variant="outline">
          <Link href={LISTINGS_PAGE}>Cancel</Link>
        </Button>
      </div>
    </form>
  );
}
