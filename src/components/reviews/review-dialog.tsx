"use client";

import { useState } from "react";
import { LoaderCircle, Star } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import type { Order } from "@/types";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

const RATINGS = ["Poor", "Fair", "Okay", "Good", "Excellent"];
const MIN_COMMENT = 10;

/** Write a review for a delivered order. The server allows one per order. */
export function ReviewDialog({ order, onClose, onDone }: { order: Order; onClose: () => void; onDone: () => void }) {
  const [rating, setRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [comment, setComment] = useState("");
  const [showErrors, setShowErrors] = useState(false);
  const [busy, setBusy] = useState(false);

  const shown = hovered || rating;
  const ratingError = showErrors && rating === 0;
  const commentError = showErrors && comment.trim().length < MIN_COMMENT;

  async function publish(event: React.FormEvent) {
    event.preventDefault();
    if (rating === 0 || comment.trim().length < MIN_COMMENT) {
      setShowErrors(true);
      return;
    }
    setBusy(true);
    try {
      await apiFetch("/reviews", {
        method: "POST",
        body: JSON.stringify({ orderId: order.id, rating, comment: comment.trim() }),
      });
      toast.success("Review published");
      onDone();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not publish your review");
      setBusy(false);
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && !busy && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Leave a review</DialogTitle>
          <DialogDescription>
            How was buying &quot;{order.listingSnapshot.title}&quot; from {order.seller.name}? Everyone can read your review, and
            you cannot change it later.
          </DialogDescription>
        </DialogHeader>

        <form method="post" onSubmit={publish} className="space-y-4" noValidate>
          <fieldset aria-describedby={ratingError ? "rating-error" : undefined}>
            <legend className="mb-1 text-sm font-medium">Your rating</legend>
            <div className="flex items-center gap-3">
              <div className="-ml-1.5 flex" onMouseLeave={() => setHovered(0)}>
                {RATINGS.map((label, index) => {
                  const value = index + 1;
                  return (
                    <label
                      key={label}
                      onMouseEnter={() => setHovered(value)}
                      className="cursor-pointer rounded-lg p-1.5 text-ring has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
                    >
                      <input
                        type="radio"
                        name="rating"
                        value={value}
                        checked={rating === value}
                        onChange={() => setRating(value)}
                        className="sr-only"
                      />
                      <span className="sr-only">
                        {value} out of 5, {label}
                      </span>
                      <Star className={cn("size-7 transition-colors", value <= shown ? "fill-current" : "opacity-40")} />
                    </label>
                  );
                })}
              </div>
              <span className="text-sm font-medium" aria-hidden="true">
                {shown ? RATINGS[shown - 1] : ""}
              </span>
            </div>
            {ratingError ? (
              <p id="rating-error" className="mt-1 text-sm text-destructive">
                Choose 1 to 5 stars
              </p>
            ) : null}
          </fieldset>

          <div className="space-y-2">
            <Label htmlFor="review-comment">Your comment</Label>
            <Textarea
              id="review-comment"
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              rows={4}
              maxLength={500}
              placeholder="Was the item as described? How was the delivery?"
              aria-invalid={commentError}
              aria-describedby={commentError ? "review-comment-error" : undefined}
            />
            {commentError ? (
              <p id="review-comment-error" className="text-sm text-destructive">
                Write at least {MIN_COMMENT} characters
              </p>
            ) : null}
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={busy}>
              Not now
            </Button>
            <Button type="submit" disabled={busy}>
              {busy ? <LoaderCircle className="size-4 animate-spin" /> : null}
              Publish review
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
