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