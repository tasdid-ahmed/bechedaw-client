"use client";

import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CircleUser, LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { optionalMobileNumber } from "@/lib/validation";
import { useApiQuery } from "@/hooks/use-api-query";
import type { ApiOne, Profile } from "@/types";
import { EmptyState } from "@/components/shared/empty-state";
import { ImageUploader } from "@/components/shared/image-uploader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";

// Same rules as the server.
const personal = z.object({
  image: z.string().nullable(),
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(60, "Use 60 characters or fewer"),
  phone: optionalMobileNumber,
  address: z
    .string()
    .trim()
    .max(200, "Use 200 characters or fewer")
    .refine((value) => value === "" || value.length >= 5, "Enter the full address"),
  businessName: z.string(),
  businessDescription: z.string(),
});
const withBusiness = personal.extend({
  businessName: z.string().trim().min(2, "Business name must be at least 2 characters").max(80, "Use 80 characters or fewer"),
  businessDescription: z.string().trim().min(10, "Write at least 10 characters").max(500, "Use 500 characters or fewer"),
});
type FormValues = z.infer<typeof personal>;

const toValues = (profile: Profile): FormValues => ({
  image: profile.image,
  name: profile.name,
  phone: profile.phone ?? "",
  address: profile.address ?? "",
  businessName: profile.businessName ?? "",
  businessDescription: profile.businessDescription ?? "",
});

export function ProfileForm() {
  const { data, error } = useApiQuery<ApiOne<Profile>>("/profile");
  if (data) return <ProfileFields profile={data.data} />;
  if (error) return <EmptyState icon={CircleUser} title="Could not load your profile" message={error} />;
  return <Skeleton className="h-96 max-w-2xl rounded-xl" />;
}

function ProfileFields({ profile }: { profile: Profile }) {
  const router = useRouter();
  const isSeller = profile.role === "seller";
  const canEditBusiness = isSeller && profile.sellerStatus === "approved";
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<FormValues>({ resolver: zodResolver(canEditBusiness ? withBusiness : personal), defaultValues: toValues(profile) });

  async function onSubmit({ businessName, businessDescription, ...own }: FormValues) {
    try {
      const { data } = await apiFetch<ApiOne<Profile>>("/profile", {
        method: "PATCH",
        body: JSON.stringify(canEditBusiness ? { ...own, businessName, businessDescription } : own),
      });
      reset(toValues(data));
      toast.success("Profile saved");
      // The sidebar and the menu show the name and photo too.
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save your profile");
    }
  }

  const field = (key: Exclude<keyof FormValues, "image">) => ({
    id: key,
    "aria-invalid": Boolean(errors[key]),
    "aria-describedby": errors[key] ? `${key}-error` : undefined,
    ...register(key),
  });
  const message = (key: keyof FormValues) =>
    errors[key] ? (
      <p id={`${key}-error`} className="text-sm text-destructive">
        {errors[key].message}
      </p>
    ) : null;

  return (
    <form method="post" onSubmit={handleSubmit(onSubmit)} className="max-w-2xl space-y-6" noValidate>
      <section className="space-y-5 rounded-xl border bg-card p-5 md:p-6">
        <h2 className="text-lg font-semibold">Personal details</h2>
        <Controller
          control={control}
          name="image"
          render={({ field: { value, onChange } }) => (
            <ImageUploader value={value} onChange={onChange} label="Upload photo" disabled={isSubmitting} />
          )}
        />
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input autoComplete="name" {...field("name")} />
            {message("name")}
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" value={profile.email} readOnly className="bg-muted" aria-describedby="email-note" />
            <p id="email-note" className="text-xs text-muted-foreground">
              You log in with this address. It cannot be changed.
            </p>
          </div>
        </div>
        <div className="space-y-2 sm:max-w-[calc(50%-0.625rem)]">
          <Label htmlFor="phone">Mobile number</Label>
          <Input type="tel" autoComplete="tel" placeholder="01712345678" {...field("phone")} />
          {message("phone")}
        </div>
        <div className="space-y-2">
          <Label htmlFor="address">Address</Label>
          <Textarea rows={3} autoComplete="street-address" placeholder="House, road, area" {...field("address")} />
          {message("address")}
        </div>
        <p className="text-sm text-muted-foreground">
          Your number and address are not shown on the marketplace.
          {profile.role === "admin" ? null : " We fill them in for you at checkout."}
        </p>
      </section>

      {isSeller ? (
        <section className="space-y-5 rounded-xl border bg-card p-5 md:p-6">
          <div>
            <h2 className="text-lg font-semibold">Business details</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {canEditBusiness
                ? "Buyers see your business name on every listing."
                : "You can change these once your seller account is approved."}
            </p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="businessName">Business name</Label>
            <Input autoComplete="organization" readOnly={!canEditBusiness} {...field("businessName")} />
            {message("businessName")}
          </div>
          <div className="space-y-2">
            <Label htmlFor="businessDescription">Business description</Label>
            <Textarea rows={4} readOnly={!canEditBusiness} {...field("businessDescription")} />
            {message("businessDescription")}
          </div>
        </section>
      ) : null}

      <Button type="submit" size="lg" className="px-5" disabled={isSubmitting || !isDirty}>
        {isSubmitting ? <LoaderCircle className="size-4 animate-spin" /> : null}
        Save changes
      </Button>
    </form>
  );
}
