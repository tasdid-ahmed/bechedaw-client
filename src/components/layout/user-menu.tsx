"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { signOut } from "@/lib/auth-client";
import { dashboardPathFor, type Role, type SellerStatus } from "@/lib/constants";
import { UserAvatar } from "@/components/layout/user-avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export type MenuUser = {
  name: string;
  email: string;
  image: string | null;
  role: Role;
  sellerStatus: SellerStatus | null;
};

export function UserMenu({ user }: { user: MenuUser }) {
  const router = useRouter();

  const links: { label: string; href: string }[] = [{ label: "Dashboard", href: dashboardPathFor(user.role) }];
  if (user.role === "seller" && user.sellerStatus === "approved") {
    links.push({ label: "My Listings", href: "/dashboard/seller/listings" });
  }
  if (user.role === "user") links.push({ label: "My Orders", href: "/dashboard/user/orders" });
  if (user.role === "seller") links.push({ label: "My Orders", href: "/dashboard/seller/purchases" });
  if (user.role === "user") links.push({ label: "Profile Settings", href: "/dashboard/user/profile" });
  if (user.role === "seller") links.push({ label: "Profile Settings", href: "/dashboard/seller/profile" });

  async function handleLogout() {
    await signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="rounded-full outline-none ring-offset-2 focus-visible:ring-2 focus-visible:ring-ring"
        aria-label="Open account menu"
      >
        <UserAvatar name={user.name} image={user.image} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="font-normal">
          <p className="truncate text-sm font-semibold">{user.name}</p>
          <p className="truncate text-xs text-muted-foreground">{user.email}</p>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {links.map((link) => (
          <DropdownMenuItem key={link.label} asChild>
            <Link href={link.href}>{link.label}</Link>
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={handleLogout} className="text-destructive focus:text-destructive">
          <LogOut className="size-4" /> Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}