"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ImagePlus, LoaderCircle, X } from "lucide-react";
import { toast } from "sonner";
import { MAX_LISTING_IMAGES } from "@/lib/constants";
import { uploadImage, validateImageFile } from "@/lib/upload";

type Props = {
  value: string[];
  onChange: (urls: string[]) => void;
  onUploadingChange?: (uploading: boolean) => void;
  max?: number;
};

/** Uploads several images at once. The first image is the cover shown on listing cards. */
export function ImageListUploader({ value, onChange, onUploadingChange, max = MAX_LISTING_IMAGES }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  async function handleFiles(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    const room = max - value.length;
    if (files.length > room) toast.error(`You can add up to ${max} images, so only the first ${room} will be uploaded.`);

    const accepted = files.slice(0, room).filter((file) => {
      const problem = validateImageFile(file);
      if (problem) toast.error(`${file.name}: ${problem}`);
      return !problem;
    });
    if (accepted.length === 0) return;

    setUploading(true);
    onUploadingChange?.(true);
    const results = await Promise.allSettled(accepted.map(uploadImage));
    setUploading(false);
    onUploadingChange?.(false);

    const urls = results.flatMap((result) => (result.status === "fulfilled" ? [result.value] : []));
    const failure = results.find((result) => result.status === "rejected");
    if (failure) toast.error(failure.reason instanceof Error ? failure.reason.message : "Some images could not be uploaded");
    if (urls.length > 0) onChange([...value, ...urls]);
  }

  return (
    <div className="space-y-2">
      <input
        ref={inputRef}
        type="file"
        multiple
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        aria-label="Listing images"
        onChange={handleFiles}
      />
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {value.map((url, index) => (
          <li key={`${url}-${index}`} className="relative aspect-square overflow-hidden rounded-xl border bg-muted">
            <Image src={url} alt={`Image ${index + 1}`} fill sizes="(min-width: 640px) 140px, 45vw" className="object-cover" />
            <button
              type="button"
              disabled={uploading}
              onClick={() => onChange(value.filter((_, position) => position !== index))}
              aria-label={`Remove image ${index + 1}`}
              className="absolute right-1.5 top-1.5 flex size-7 items-center justify-center rounded-full bg-primary/80 text-primary-foreground hover:bg-primary disabled:opacity-50"
            >
              <X className="size-4" />
            </button>
            {index === 0 ? (
              <span className="absolute inset-x-0 bottom-0 bg-primary/80 py-1 text-center text-xs font-medium text-primary-foreground">
                Cover
              </span>
            ) : (
              <button
                type="button"
                disabled={uploading}
                onClick={() => onChange([url, ...value.filter((_, position) => position !== index)])}
                aria-label={`Use image ${index + 1} as the cover`}
                className="absolute inset-x-0 bottom-0 bg-card/90 py-1 text-center text-xs font-medium hover:bg-card disabled:opacity-50"
              >
                Make cover
              </button>
            )}
          </li>
        ))}
        {value.length < max ? (
          <li>
            <button
              type="button"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className="flex aspect-square w-full flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed bg-muted/60 text-sm text-muted-foreground transition-colors hover:border-ring hover:text-foreground"
            >
              {uploading ? <LoaderCircle className="size-5 animate-spin" /> : <ImagePlus className="size-5" />}
              {uploading ? "Uploading..." : "Add images"}
            </button>
          </li>
        ) : null}
      </ul>
      <p className="text-xs text-muted-foreground">
        {value.length} of {max} images. JPG, PNG or WebP, up to 2 MB each.
      </p>
    </div>
  );
}
