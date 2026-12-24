export const ROLES = ["admin", "user", "seller"] as const;
export type Role = (typeof ROLES)[number];

export const SELLER_STATUSES = ["pending", "approved", "rejected"] as const;
export type SellerStatus = (typeof SELLER_STATUSES)[number];

// Roles a person may pick at sign-up. Admin is never self-assignable.
export const SIGNUP_ROLES = ["user", "seller"] as const;

export const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z]).{6,}$/;
export const PASSWORD_MESSAGE =
  "Password must be at least 6 characters and include an uppercase and a lowercase letter";

// User fields only the server may change (never via Better Auth's update-user).
export const PROTECTED_USER_FIELDS = [
  "role",
  "sellerStatus",
  "isBanned",
  "businessName",
  "businessDescription",
  "phone",
  "address",
] as const;

export const dashboardPathFor = (role: Role) => `/dashboard/${role}`;
export const LISTING_STATUSES = ["pending", "approved", "rejected", "sold"] as const;
export type ListingStatus = (typeof LISTING_STATUSES)[number];

export const LISTING_CONDITIONS = ["new", "like-new", "used", "refurbished"] as const;
export type ListingCondition = (typeof LISTING_CONDITIONS)[number];

export const CONDITION_LABELS: Record<ListingCondition, string> = {
  new: "New",
  "like-new": "Like new",
  used: "Used",
  refurbished: "Refurbished",
};

export const MAX_LISTING_IMAGES = 5;

export const CONDITION_HINTS: Record<ListingCondition, string> = {
  new: "Never used.",
  "like-new": "Barely used, with no visible marks.",
  used: "Works well and shows normal signs of use.",
  refurbished: "Repaired or restored to full working order.",
};
