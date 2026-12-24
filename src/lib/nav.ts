import {
  ClipboardList,
  CircleUser,
  CreditCard,
  Heart,
  LayoutDashboard,
  Package,
  PackagePlus,
  Receipt,
  ShoppingBag,
  ShoppingCart,
  Star,
  Store,
  Tags,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { Role } from "./constants";

export const publicNav = [
  { label: "Home", href: "/" },
  { label: "Browse Listings", href: "/listings" },
  { label: "Categories", href: "/categories" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
] as const;

export type NavItem = { label: string; href: string; icon: LucideIcon; approvedOnly?: boolean };

export const dashboardNav: Record<Role, NavItem[]> = {
  user: [
    { label: "Overview", href: "/dashboard/user", icon: LayoutDashboard },
    { label: "My Orders", href: "/dashboard/user/orders", icon: ShoppingBag },
    { label: "Payments", href: "/dashboard/user/payments", icon: CreditCard },
    { label: "Wishlist", href: "/dashboard/user/wishlist", icon: Heart },
    { label: "My Reviews", href: "/dashboard/user/reviews", icon: Star },
    { label: "Become a Seller", href: "/dashboard/user/become-seller", icon: Store },
    { label: "Profile", href: "/dashboard/user/profile", icon: CircleUser },
  ],
  seller: [
    { label: "Overview", href: "/dashboard/seller", icon: LayoutDashboard },
    { label: "My Listings", href: "/dashboard/seller/listings", icon: Package, approvedOnly: true },
    { label: "Create Listing", href: "/dashboard/seller/listings/create", icon: PackagePlus, approvedOnly: true },
    { label: "My Sales", href: "/dashboard/seller/sales", icon: Receipt, approvedOnly: true },
    { label: "My Purchases", href: "/dashboard/seller/purchases", icon: ShoppingBag },
    { label: "Payments", href: "/dashboard/seller/payments", icon: CreditCard },
    { label: "Wishlist", href: "/dashboard/seller/wishlist", icon: Heart },
    { label: "Profile", href: "/dashboard/seller/profile", icon: CircleUser },
  ],
  admin: [
    { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
    { label: "Users", href: "/dashboard/admin/users", icon: Users },
    { label: "Sellers", href: "/dashboard/admin/sellers", icon: Store },
    { label: "Listings", href: "/dashboard/admin/listings", icon: ClipboardList },
    { label: "Categories", href: "/dashboard/admin/categories", icon: Tags },
    { label: "Orders", href: "/dashboard/admin/orders", icon: ShoppingCart },
    { label: "Transactions", href: "/dashboard/admin/transactions", icon: CreditCard },
    { label: "Reviews", href: "/dashboard/admin/reviews", icon: Star },
    { label: "Profile", href: "/dashboard/admin/profile", icon: CircleUser },
  ],
};