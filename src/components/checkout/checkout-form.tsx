"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { LoaderCircle, LockKeyhole } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { formatBDT } from "@/lib/format";
import { goToPayment } from "@/lib/orders";
import { mobileNumber } from "@/lib/validation";
import type { ApiOne, Order } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

// Same rules as the server.
const schema = z.object({
  fullName: z.string().trim().min(2, "Enter the receiver's name").max(60, "Use 60 characters or fewer"),
  phone: mobileNumber,
  address: z.string().trim().min(5, "Enter the full address").max(200, "Use 200 characters or fewer"),
  city: z.string().trim().min(2, "Enter the city or district").max(60, "Use 60 characters or fewer"),
});
type FormValues = z.infer<typeof schema>;

type Props = {
  listingId: string;
  price: number;
  /** From the buyer's profile, to save typing. They can still change everything. */
  contact: { name: string; phone: string | null; address: string | null };
};

export function CheckoutForm({ listingId, price, contact }: Props) {
  const [problem, setProblem] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { fullName: contact.name, phone: contact.phone ?? "", address: contact.address ?? "", city: "" },
  });

  async function onSubmit(shippingAddress: FormValues) {
    setProblem(null);
    try {
      // Only the listing id is sent. The server reads the price itself.
      const { data } = await apiFetch<ApiOne<Order>>("/orders", {
        method: "POST",
        body: JSON.stringify({ listingId, shippingAddress }),
      });
      await goToPayment(data.id);
    } catch (error) {
      setProblem(error instanceof Error ? error.message : "Could not start the payment. Please try again.");
    }
  }

  const field = (key: keyof FormValues) => ({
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
    <form method="post" onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="fullName">Receiver&apos;s name</Label>
          <Input autoComplete="name" {...field("fullName")} />
          {message("fullName")}
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone">Mobile number</Label>
          <Input type="tel" autoComplete="tel" placeholder="01712345678" {...field("phone")} />
          {message("phone")}
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="address">Address</Label>
        <Textarea rows={3} autoComplete="street-address" placeholder="House, road, area" {...field("address")} />
        {message("address")}
      </div>
      <div className="space-y-2">
        <Label htmlFor="city">City or district</Label>
        <Input autoComplete="address-level2" placeholder="Dhaka" {...field("city")} />
        {message("city")}
      </div>

      {problem ? (
        <p role="alert" className="rounded-xl border border-[#f2664f]/40 bg-[#ffe6e1]/50 px-4 py-3 text-sm">
          {problem}
        </p>
      ) : null}

      <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? <LoaderCircle className="size-4 animate-spin" /> : <LockKeyhole className="size-4" />}
        {isSubmitting ? "Opening payment page..." : `Continue to pay ${formatBDT(price)}`}
      </Button>
    </form>
  );
}
