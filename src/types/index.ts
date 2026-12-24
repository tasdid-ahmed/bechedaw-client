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
  /** Only in the details of one user. */
  recentOrders?: (Pick<Order, "id" | "listingSnapshot" | "amount" | "status" | "createdAt"> & { as: "buyer" | "seller" })[];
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
  isReserved: boolean;
  createdAt: string;
  seller?: { id: string; name: string; email: string; businessName?: string | null; isBanned?: boolean };
};

/** The signed-in user's own details, from `GET /profile`. */
export type Profile = {
  id: string;
  name: string;
  email: string;
  role: Role;
  sellerStatus: SellerStatus | null;
  image: string | null;
  phone: string | null;
  address: string | null;
  businessName: string | null;
  businessDescription: string | null;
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
  /** `sold` only appears in a wishlist: the marketplace lists what is still for sale. */
  status: Extract<ListingStatus, "approved" | "sold">;
  isFeatured: boolean;
  isReserved: boolean;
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
  isReserved: boolean;
  views: number;
  createdAt: string;
  category: { id: string; name: string; slug: string; isActive: boolean } | null;
  seller: {
    id: string;
    name: string;
    image: string | null;
    memberSince: string | null;
    rating?: { average: number | null; count: number };
  } | null;
};

export type OrderStatus = "pending" | "confirmed" | "shipped" | "delivered" | "cancelled" | "refunded";
export type OrderViewer = "buyer" | "seller" | "admin";
export type OrderAction = "pay" | "cancel" | "ship" | "deliver" | "review" | "requestRefund" | "approveRefund" | "rejectRefund";

/** `actions` is decided by the server: what this viewer may do with the order right now. */
export type Order = {
  id: string;
  listingId: string;
  listingSnapshot: { title: string; image: string; price: number };
  amount: number;
  status: OrderStatus;
  paymentStatus: "unpaid" | "paid" | "failed" | "refunded";
  shippingAddress: { fullName: string; phone: string; address: string; city: string };
  timeline: { status: OrderStatus; at: string; by: OrderViewer | "system" }[];
  refundRequest: {
    status: "pending" | "approved" | "rejected";
    reason: string;
    requestedAt: string;
    rejectionReason?: string;
  } | null;
  cancelReason: "buyer" | "expired" | null;
  reservedUntil: string | null;
  createdAt: string;
  buyer: { id: string; name: string; email?: string };
  seller: { id: string; name: string; email?: string };
  /** The buyer's review. When an admin removed it, only the buyer and admins still get it. */
  review: { rating: number; comment: string; createdAt: string; isRemoved: boolean } | null;
  viewer: OrderViewer;
  actions: OrderAction[];
};

export type OrderDetails = Order & {
  payment: {
    transactionId: string;
    amount: number;
    method: string;
    status: "paid" | "refunded";
    paidAt?: string;
    refundedAt?: string;
  } | null;
};

export type PaymentRow = {
  id: string;
  orderId: string;
  transactionId: string;
  amount: number;
  method: string;
  status: "pending" | "paid" | "failed" | "refunded";
  createdAt: string;
  paidAt?: string;
  listingTitle?: string;
  /** Only in the admin's list. */
  buyer?: { id: string; name: string; email: string };
  seller?: { id: string; name: string; email: string };
};

type ReviewBase = {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  item?: { title: string; image: string };
};
export type PublicReview = ReviewBase & { reviewer: { name: string; image: string | null } };
export type MyReview = ReviewBase & { orderId: string; isRemoved: boolean; seller: { id: string; name: string } };
export type AdminReview = MyReview & { reviewer: { name: string; image: string | null; email?: string } };

/** `average` is null while the seller has no reviews. */
export type SellerReviewList = ApiList<PublicReview> & { meta: { average: number | null } };


/** "approved" is shown as "Active". */
export type ListingTotals = { total: number; approved: number; pending: number; sold: number; rejected: number };

/** The `monthly` lists hold the last six months ("2026-12"), oldest first. */
export type BuyerAnalytics = {
  orders: number;
  spent: number;
  wishlist: number;
  reviews: number;
  monthly: { month: string; orders: number; spent: number }[];
};
export type SellerAnalytics = {
  listings: ListingTotals;
  orders: number;
  revenue: number;
  pendingShipments: number;
  monthly: { month: string; orders: number; revenue: number }[];
};
export type AdminAnalytics = {
  users: { total: number; buyers: number };
  sellers: { total: number; approved: number; pending: number };
  listings: ListingTotals;
  orders: number;
  revenue: number;
  pendingApplications: number;
  /** `approved` and `rejected` are decisions on seller applications. */
  monthly: { month: string; listings: number; orders: number; revenue: number; approved: number; rejected: number }[];
  categories: { id: string; name?: string; listings: number }[];
  topSellers: { id: string; name: string; listings: number; orders: number; revenue: number }[];
};

/** One answer of the shopping assistant. The listings and categories are always real ones from the database. */
export type AssistantReply = {
  reply: string;
  listings: ListingCardData[];
  categories: { name: string; slug: string }[];
  /** What it looked for, with the names the Browse page uses. Null when no search was needed. */
  search: { query: Record<string, string | number>; total: number } | null;
};
