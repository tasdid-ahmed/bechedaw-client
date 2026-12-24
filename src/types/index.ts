import type { ListingCondition, ListingStatus, Role, SellerStatus } from "@/lib/constants";

export type ApiOne<T> = { success: boolean; data: T; message?: string };
export type ApiList<T> = {
  success: boolean;
  data: T[];
  meta: { page: number; limit: number; total: number; totalPages: number };
};

export type Category = {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string | null;
  isActive: boolean;
  listingCount: number;
  createdAt: string;
};

export type AppNotification = {
  id: string;
  type: string;
  title: string;
  message: string;
  link: string | null;
  isRead: boolean;
  createdAt: string;
};

export type SellerApplication = {
  id: string;
  businessName: string;
  businessDescription: string;
  nidOrDocument: string;
  status: SellerStatus;
  rejectionReason: string | null;
  createdAt: string;
  reviewedAt: string | null;
  user?: { id: string; name: string; email: string; image: string | null; role: Role };
};

export type ManagedUser = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: Role;
  sellerStatus: SellerStatus | null;
  isBanned: boolean;
  phone?: string | null;
  address?: string | null;
  businessName?: string | null;
  businessDescription?: string | null;
  createdAt: string;
};

/** A listing as its seller or an admin sees it. `seller` is only sent to admins. */
export type ManagedListing = {
  id: string;
  title: string;
  description: string;
  images: string[];
  price: number;
  categoryId: string;
  category?: { id: string; name: string; slug: string };
  condition: ListingCondition;
  location: string;
  status: ListingStatus;
  isFeatured: boolean;
  views: number;
  rejectionReason: string | null;
  createdAt: string;
  seller?: { id: string; name: string; email: string; businessName?: string | null; isBanned?: boolean };
};

/** What a listing card shows to everyone. */
export type ListingCardData = {
  id: string;
  title: string;
  shortDescription: string;
  image: string;
  price: number;
  condition: ListingCondition;
  location: string;
  isFeatured: boolean;
  views: number;
  createdAt: string;
  category?: { id: string; name: string; slug: string };
};

export type ListingDetails = {
  id: string;
  title: string;
  description: string;
  images: string[];
  price: number;
  condition: ListingCondition;
  location: string;
  status: Extract<ListingStatus, "approved" | "sold">;
  isFeatured: boolean;
  views: number;
  createdAt: string;
  category: { id: string; name: string; slug: string } | null;
  seller: { id: string; name: string; image: string | null; memberSince: string | null } | null;
};
