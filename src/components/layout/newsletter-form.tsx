"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function NewsletterForm() {
  const [email, setEmail] = useState("");

  return (
    <form
      className="flex gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        if (!/^\S+@\S+\.\S+$/.test(email)) {
          toast.error("Please enter a valid email address");
          return;
        }
        toast.success("Thanks for subscribing!");
        setEmail("");
      }}
    >
      <Input
        type="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        placeholder="Your email"
        aria-label="Email for newsletter"
        className="border-white/20 bg-white/10 text-white placeholder:text-white/50"
      />
      <Button type="submit" className="bg-accent text-accent-foreground hover:bg-accent/90">
        Subscribe
      </Button>
    </form>
  );
}