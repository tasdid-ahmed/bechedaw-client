"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { LoaderCircle } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { ImageUploader } from "@/components/shared/image-uploader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const schema = z.object({
  businessName: z.string().trim().min(2, "Business name must be at least 2 characters").max(80, "Business name is too long"),
  businessDescription: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(500, "Description must be 500 characters or fewer"),
});
type FormValues = z.infer<typeof schema>;

export function SellerApplicationForm({
  onSubmitted,
  defaults,
}: {
  onSubmitted: () => void;
  defaults?: Partial<FormValues>;
}) {
  const [documentUrl, setDocumentUrl] = useState<string | null>(null);
  const [documentError, setDocumentError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { businessName: defaults?.businessName ?? "", businessDescription: defaults?.businessDescription ?? "" },
  });

  async function onSubmit(values: FormValues) {
    if (!documentUrl) {
      setDocumentError("Please upload your NID or a business document");
      return;
    }
    try {
      await apiFetch("/seller-applications", {
        method: "POST",
        body: JSON.stringify({ ...values, nidOrDocument: documentUrl }),
      });
      toast.success("Application submitted. An admin will review it shortly.");
      onSubmitted();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not submit your application");
    }
  }

  return (
    <form method="post" onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      <div className="space-y-2">
        <Label htmlFor="businessName">Business name</Label>
        <Input id="businessName" placeholder="e.g. Rahim's Second-Hand Store" {...register("businessName")} />
        {errors.businessName ? <p className="text-sm text-destructive">{errors.businessName.message}</p> : null}
      </div>

      <div className="space-y-2">
        <Label htmlFor="businessDescription">Business description</Label>
        <Textarea
          id="businessDescription"
          rows={4}
          placeholder="What do you plan to sell, and where are you based?"
          {...register("businessDescription")}
        />
        {errors.businessDescription ? <p className="text-sm text-destructive">{errors.businessDescription.message}</p> : null}
      </div>

      <div className="space-y-2">
        <Label>NID or business document</Label>
        <ImageUploader
          value={documentUrl}
          onChange={(url) => {
            setDocumentUrl(url);
            setDocumentError(null);
          }}
          label="Upload document"
        />
        {documentError ? <p className="text-sm text-destructive">{documentError}</p> : null}
      </div>

      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? <LoaderCircle className="size-4 animate-spin" /> : null}
        {isSubmitting ? "Submitting..." : "Submit application"}
      </Button>
    </form>
  );
}