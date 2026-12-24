"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LogOut, Menu } from "lucide-react";
import { signOut } from "@/lib/auth-client";
import type { Role, SellerStatus } from "@/lib/constants";
import { dashboardNav } from "@/lib/nav";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/brand/logo";
import { UserAvatar } from "@/components/layout/user-avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { NotificationBell } from "@/components/layout/notification-bell";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";

type ShellUser = { name: string; email: string; image: string | null; role: Role; sellerStatus: SellerStatus | null };

const roleLabel: Record<Role, string> = { user: "Buyer", seller: "Seller", admin: "Admin" };

export function DashboardShell({ user, children }: { user: ShellUser; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const approved = user.role !== "seller" || user.sellerStatus === "approved";
  const items = dashboardNav[user.role].filter((item) => !item.approvedOnly || approved);
  const base = `/dashboard/${user.role}`;
  // Longest match wins, so "Create Listing" does not also highlight "My Listings".
  const activeHref = items
    .map((item) => item.href)
    .filter((href) => pathname === href || (href !== base && pathname.startsWith(`${href}/`)))
    .sort((a, b) => b.length - a.length)[0];

  // Layouts are not re-rendered on client navigation. Being on another role's pages means the role
  // changed on the server (e.g. a buyer was approved as a seller), so reload the user and the sidebar.
  const roleChanged = pathname.startsWith("/dashboard/") && !pathname.startsWith(base);
  useEffect(() => {
    if (roleChanged) router.refresh();
  }, [roleChanged, router]);

  async function handleLogout() {
    await signOut();
    router.push("/");
    router.refresh();
  }

  const nav = (
    <nav className="flex flex-col gap-1 px-3" aria-label="Dashboard">
      {items.map((item) => {
        const Icon = item.icon;
        const active = item.href === activeHref;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setOpen(false)}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
              active
                ? "bg-sidebar-accent text-sidebar-foreground"
                : "text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
            )}
          >
            <span className={cn("h-5 w-1 rounded-full", active ? "bg-sidebar-primary" : "bg-transparent")} />
            <Icon className="size-4" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );

  const roleBadge =
    user.role === "seller" && user.sellerStatus && user.sellerStatus !== "approved"
      ? `Seller (${user.sellerStatus})`
      : roleLabel[user.role];

  return (
    <div className="min-h-screen bg-muted/40">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-sidebar py-5 text-sidebar-foreground lg:flex">
        <div className="px-5 pb-6">
          <Logo tone="light" />
        </div>
        <div className="flex-1 overflow-y-auto">{nav}</div>
        <div className="px-3 pt-4">
          <Button
            variant="ghost"
            className="w-full justify-start text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground"
            onClick={handleLogout}
          >
            <LogOut className="size-4" /> Logout
          </Button>
        </div>
      </aside>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left" className="w-72 gap-0 border-0 bg-sidebar p-0 py-5 text-sidebar-foreground">
          <SheetHeader className="px-5 pb-6 text-left">
            <SheetTitle asChild>
              <div>
                <Logo tone="light" />
              </div>
            </SheetTitle>
            <SheetDescription className="sr-only">Dashboard navigation</SheetDescription>
          </SheetHeader>
          {nav}
        </SheetContent>
      </Sheet>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b bg-background/90 px-4 backdrop-blur md:px-6">
          <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu">
            <Menu className="size-5" />
          </Button>
          <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
            <Link href="/">View site</Link>
          </Button>
          <div className="ml-auto flex items-center gap-3">
            <NotificationBell />
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold leading-tight">{user.name}</p>
              <p className="text-xs text-muted-foreground">{user.email}</p>
            </div>
            <Badge variant="secondary" className="hidden sm:inline-flex">
              {roleBadge}
            </Badge>
            <UserAvatar name={user.name} image={user.image} />
            <Button variant="ghost" size="icon" onClick={handleLogout} aria-label="Logout" className="lg:hidden">
              <LogOut className="size-4" />
            </Button>
          </div>
        </header>
        <main className="p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}