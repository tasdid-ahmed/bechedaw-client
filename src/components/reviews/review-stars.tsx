import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function ReviewStars({ rating, className }: { rating: number; className?: string }) {
  return (
    <span role="img" aria-label={`${rating} out of 5 stars`} className={cn("inline-flex shrink-0 gap-0.5 text-ring", className)}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star key={star} className={cn("size-4", star <= Math.round(rating) ? "fill-current" : "opacity-35")} />
      ))}
    </span>
  );
}
