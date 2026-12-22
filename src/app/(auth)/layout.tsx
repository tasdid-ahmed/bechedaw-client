import { redirect } from "next/navigation";
import { BadgeCheck, CreditCard, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { getCurrentUser } from "@/lib/session";

const points = [
  { icon: BadgeCheck, text: "Verified sellers, approved by our team" },
  { icon: ShieldCheck, text: "Every listing is moderated before it goes live" },
  { icon: CreditCard, text: "Secure online payments, verified server-side" },
];

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (user) redirect("/dashboard");

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <aside className="hidden flex-col justify-between bg-primary p-12 text-primary-foreground lg:flex">
        <Logo tone="light" />
        <div>
          <h2 className="max-w-md text-4xl font-bold leading-tight">Buy and sell pre-owned goods you can trust.</h2>
          <ul className="mt-8 space-y-4">
            {points.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-white/80">
                <span className="flex size-9 items-center justify-center rounded-full bg-accent text-accent-foreground">
                  <Icon className="size-4" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
        <p className="text-sm text-white/50">&copy; {new Date().getFullYear()} Bechedaw.com</p>
      </aside>
      <main className="flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}