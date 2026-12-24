import type { PublicReview } from "@/types";
import { UserAvatar } from "@/components/layout/user-avatar";
import { ReviewStars } from "@/components/reviews/review-stars";
import { cn } from "@/lib/utils";

const columns = ["", "", "md:grid-cols-2", "md:grid-cols-3"];

export function Testimonials({ reviews }: { reviews: PublicReview[] }) {
  return (
    <ul className={cn("grid grid-cols-1 gap-5", columns[reviews.length])}>
      {reviews.map((review) => (
        <li key={review.id}>
          <figure className="flex h-full flex-col rounded-xl bg-secondary p-6">
            <ReviewStars rating={review.rating} />
            <blockquote className="mt-4 flex-1">
              <p className="line-clamp-6 font-heading text-lg leading-snug font-medium break-words">{review.comment}</p>
            </blockquote>
            <figcaption className="mt-6 flex items-center gap-3">
              <UserAvatar name={review.reviewer.name} image={review.reviewer.image} className="size-10 bg-card" />
              <span className="min-w-0 text-sm">
                <span className="block truncate font-semibold">{review.reviewer.name}</span>
                <span className="block truncate text-muted-foreground">Bought {review.item?.title ?? "an item"}</span>
              </span>
            </figcaption>
          </figure>
        </li>
      ))}
    </ul>
  );
}
