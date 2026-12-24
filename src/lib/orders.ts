import type { ApiOne } from "@/types";
import { apiFetch } from "./api";

/** The short number people see. The search boxes accept it too. */
export const orderNumber = (id: string) => `#${id.slice(-8).toUpperCase()}`;

/** Opens the Stripe payment page of an unpaid order. The server returns the same page if one is already open. */
export async function goToPayment(orderId: string) {
  const { data } = await apiFetch<ApiOne<{ url: string }>>("/payments/checkout", {
    method: "POST",
    body: JSON.stringify({ orderId }),
  });
  window.location.assign(data.url);
}
