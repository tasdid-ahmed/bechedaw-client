"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const schema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(60, "Name must be 60 characters or fewer"),
  email: z.string().trim().pipe(z.email("Enter a valid email address")),
  message: z.string().trim().min(10, "Write at least 10 characters").max(1000, "Message must be 1,000 characters or fewer"),
});
type FormValues = z.infer<typeof schema>;

/** UI only (decision D19 in the plan): the form is checked and confirmed, but nothing is stored or sent. */
export function ContactForm() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { name: "", email: "", message: "" } });

  return (
    <form
      method="post"
      onSubmit={handleSubmit((values) => {
        toast.success(`Thanks for your message, ${values.name}`);
        reset();
      })}
      className="space-y-5 rounded-xl border bg-card p-5 md:p-6"
      noValidate
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="contact-name">Name</Label>
          <Input id="contact-name" autoComplete="name" className="h-10" aria-invalid={Boolean(errors.name)} {...register("name")} />
          {errors.name ? <p className="text-sm text-destructive">{errors.name.message}</p> : null}
        </div>
        <div className="space-y-2">
          <Label htmlFor="contact-email">Email</Label>
          <Input
            id="contact-email"
            type="email"
            autoComplete="email"
            className="h-10"
            aria-invalid={Boolean(errors.email)}
            {...register("email")}
          />
          {errors.email ? <p className="text-sm text-destructive">{errors.email.message}</p> : null}
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="contact-message">Message</Label>
        <Textarea
          id="contact-message"
          className="min-h-36"
          placeholder="Tell us what happened. Add a listing link if it is about an item."
          aria-invalid={Boolean(errors.message)}
          {...register("message")}
        />
        {errors.message ? <p className="text-sm text-destructive">{errors.message.message}</p> : null}
      </div>
      <Button type="submit" className="h-10 px-5">
        Send message
      </Button>
    </form>
  );
}
