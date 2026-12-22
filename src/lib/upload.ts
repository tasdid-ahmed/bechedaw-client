import { apiFetch } from "./api";

export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

/** Returns an error message, or null when the file is acceptable. */
export function validateImageFile(file: File): string | null {
  if (!ALLOWED_TYPES.includes(file.type)) return "Only JPG, PNG or WebP images are allowed";
  if (file.size > MAX_IMAGE_BYTES) return "Image must be 2 MB or smaller";
  return null;
}

export async function uploadImage(file: File): Promise<string> {
  const body = new FormData();
  body.append("image", file);
  const response = await apiFetch<{ success: boolean; data: { url: string } }>("/uploads/image", {
    method: "POST",
    body,
  });
  return response.data.url;
}