"use client";

import { motion, MotionConfig } from "motion/react";
import { CreditCard, PackageCheck, Store, UserPlus } from "lucide-react";

const steps = [
  { icon: UserPlus, title: "Create your account", text: "Join as a buyer, or as a seller if you have something to sell." },
  { icon: Store, title: "List or browse", text: "Sellers add photos and a price. Buyers search by category, price and area." },
  { icon: CreditCard, title: "Pay securely", text: "Buyers pay online, and we confirm every payment before the seller ships." },
  { icon: PackageCheck, title: "Receive and review", text: "Get your item, confirm the delivery and leave a review for the seller." },
];

export function HowItWorks() {
  return (
    <MotionConfig reducedMotion="user">
      <ol className="relative grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
        {/* One line runs through the four steps and draws itself when it comes into view. */}
        <motion.span
          aria-hidden="true"
          className="absolute left-7 right-[calc(25%-1.75rem)] top-7 hidden h-px origin-left bg-ring/50 lg:block"
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, amount: 1 }}
          transition={{ duration: 1.2, ease: "easeInOut" }}
        />
        {steps.map(({ icon: Icon, title, text }, index) => (
          <li key={title} className="relative">
            <span className="flex size-14 items-center justify-center rounded-full bg-primary text-accent ring-8 ring-background">
              <Icon className="size-6" />
            </span>
            <h3 className="mt-5 text-lg font-semibold">
              {index + 1}. {title}
            </h3>
            <p className="mt-1.5 max-w-xs text-sm text-muted-foreground">{text}</p>
          </li>
        ))}
      </ol>
    </MotionConfig>
  );
}
