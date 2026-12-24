"use client";

import { useState } from "react";
import { CreditCard, LoaderCircle, PackageCheck, Star, Truck, Undo2, X, type LucideIcon } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { formatBDT } from "@/lib/format";
import { goToPayment } from "@/lib/orders";
import type { Order, OrderAction } from "@/types";
import { ReviewDialog } from "@/components/reviews/review-dialog";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

type ConfirmedAction = Exclude<OrderAction, "pay" | "review">;
type Copy = {
  label: string;
  icon: LucideIcon;
  title: string;
  text: string;
  success: string;
  path: string;
  method?: "POST";
  destructive?: boolean;
  /** Set when the server needs a reason: the placeholder of the text box. */
  reason?: string;
};

function copyFor(order: Order, action: ConfirmedAction): Copy {
  const item = `"${order.listingSnapshot.title}"`;
  const own = `/orders/${order.id}`;
  switch (action) {
    case "cancel":
      return {
        label: "Cancel order",
        icon: X,
        title: "Cancel this order?",
        text: `You have not paid yet. ${item} goes back on sale for other buyers.`,
        success: "Order cancelled",
        path: `${own}/cancel`,
        destructive: true,
      };
    case "ship":
      return {
        label: "Mark as shipped",
        icon: Truck,
        title: "Mark as shipped?",
        text: `Confirm that ${item} is on its way to ${order.shippingAddress.fullName}. The buyer is notified.`,
        success: "Marked as shipped",
        path: `/seller/orders/${order.id}/ship`,
      };
    case "deliver":
      return order.viewer === "seller"
        ? {
            label: "Mark as delivered",
            icon: PackageCheck,
            title: "Mark as delivered?",
            text: `Confirm that the buyer has received ${item}. This completes the order.`,
            success: "Marked as delivered",
            path: `/seller/orders/${order.id}/deliver`,
          }
        : {
            label: "Mark as delivered",
            icon: PackageCheck,
            title: "Did you receive your item?",
            text: `Confirm only once you have ${item} and it is as described. A refund is not possible after this.`,
            success: "Marked as delivered",
            path: `${own}/deliver`,
          };
    case "requestRefund":
      return {
        label: "Request a refund",
        icon: Undo2,
        title: "Request a refund?",
        text: "An admin reads your reason and decides. You can ask once per order.",
        success: "Refund requested",
        path: `${own}/refund-request`,
        method: "POST",
        reason: "What went wrong? At least 10 characters",
      };
    case "approveRefund":
      return {
        label: "Approve refund",
        icon: Undo2,
        title: "Refund this order?",
        text: `${formatBDT(order.amount)} goes back to the buyer's card and ${item} goes back on sale. This cannot be undone.`,
        success: "Refund sent to the buyer",
        path: `/admin/orders/${order.id}/refund/approve`,
        destructive: true,
      };
    case "rejectRefund":
      return {
        label: "Reject request",
        icon: X,
        title: "Reject this refund request?",
        text: "The order continues as normal. The buyer sees your reason.",
        success: "Refund request rejected",
        path: `/admin/orders/${order.id}/refund/reject`,
        reason: "Reason, shown to the buyer. At least 10 characters",
      };
  }
}

const NEXT_STEP: OrderAction[] = ["pay", "ship", "deliver", "review"];
const PRIMARY: OrderAction[] = [...NEXT_STEP, "approveRefund"];

/** Buttons for everything the server allows on this order. In tables, `compact` keeps only the next step. */
export function OrderActions({ order, onChanged, compact }: { order: Order; onChanged: () => void; compact?: boolean }) {
  const [action, setAction] = useState<ConfirmedAction | null>(null);
  const [reviewing, setReviewing] = useState(false);
  const [reason, setReason] = useState("");
  const [reasonError, setReasonError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const visible = compact ? order.actions.filter((name) => NEXT_STEP.includes(name)) : order.actions;
  const copy = action ? copyFor(order, action) : null;

  async function pay() {
    setBusy(true);
    try {
      await goToPayment(order.id);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not open the payment page");
      onChanged();
    } finally {
      // Also after success: the button must work again when the buyer comes back with the Back button.
      setBusy(false);
    }
  }

  function open(name: ConfirmedAction) {
    setReason("");
    setReasonError(null);
    setAction(name);
  }

  async function confirm() {
    if (!copy) return;
    if (copy.reason && reason.trim().length < 10) {
      setReasonError("Write at least 10 characters");
      return;
    }
    setBusy(true);
    try {
      await apiFetch(copy.path, {
        method: copy.method ?? "PATCH",
        body: copy.reason ? JSON.stringify({ reason: reason.trim() }) : undefined,
      });
      toast.success(copy.success);
      setAction(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Something went wrong");
    } finally {
      setBusy(false);
      onChanged();
    }
  }

  if (visible.length === 0) return null;
  return (
    <>
      {visible.map((name) => {
        if (name === "pay") {
          return (
            <Button key={name} size="sm" onClick={pay} disabled={busy}>
              {busy && !action ? <LoaderCircle className="size-4 animate-spin" /> : <CreditCard className="size-4" />}
              Pay now
            </Button>
          );
        }
        if (name === "review") {
          return (
            <Button key={name} size="sm" onClick={() => setReviewing(true)}>
              <Star className="size-4" /> Leave a review
            </Button>
          );
        }
        const { label, icon: Icon } = copyFor(order, name);
        return (
          <Button key={name} size="sm" variant={PRIMARY.includes(name) ? "default" : "outline"} onClick={() => open(name)} disabled={busy}>
            <Icon className="size-4" /> {label}
          </Button>
        );
      })}

      <ConfirmDialog
        open={copy !== null}
        onOpenChange={(next) => !next && setAction(null)}
        title={copy?.title ?? ""}
        description={copy?.text ?? ""}
        confirmLabel={copy?.label}
        cancelLabel={action === "cancel" ? "Keep order" : "Cancel"}
        destructive={copy?.destructive}
        loading={busy}
        onConfirm={confirm}
      >
        {copy?.reason ? (
          <div className="space-y-2">
            <Textarea
              value={reason}
              onChange={(event) => {
                setReason(event.target.value);
                setReasonError(null);
              }}
              rows={3}
              maxLength={500}
              placeholder={copy.reason}
              aria-label="Reason"
              aria-invalid={reasonError !== null}
            />
            {reasonError ? <p className="text-sm text-destructive">{reasonError}</p> : null}
          </div>
        ) : null}
      </ConfirmDialog>

      {reviewing ? (
        <ReviewDialog
          order={order}
          onClose={() => setReviewing(false)}
          onDone={() => {
            setReviewing(false);
            onChanged();
          }}
        />
      ) : null}
    </>
  );
}
