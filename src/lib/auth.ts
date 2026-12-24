import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { jwt } from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { ObjectId } from "mongodb";
import { db } from "./mongodb";
import { PASSWORD_MESSAGE, PASSWORD_REGEX, PROTECTED_USER_FIELDS, SIGNUP_ROLES } from "./constants";

const baseURL = process.env.BETTER_AUTH_URL;
if (!baseURL) throw new Error("BETTER_AUTH_URL is not set");

const googleEnabled = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

export const auth = betterAuth({
  baseURL,
  secret: process.env.BETTER_AUTH_SECRET,
  database: mongodbAdapter(db),
  trustedOrigins: [baseURL],
  emailAndPassword: { enabled: true, minPasswordLength: 6, autoSignIn: true },
  ...(googleEnabled
    ? {
        socialProviders: {
          google: {
            clientId: process.env.GOOGLE_CLIENT_ID as string,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
          },
        },
      }
    : {}),
  user: {
    modelName: "users", // spec collection name
    additionalFields: {
      // The only client-writable extra field, and only at sign-up (validated in the hooks below).
      role: { type: "string", required: false, input: true },
      sellerStatus: { type: "string", required: false, input: false },
      isBanned: { type: "boolean", required: false, defaultValue: false, input: false },
      phone: { type: "string", required: false, input: false },
      address: { type: "string", required: false, input: false },
      businessName: { type: "string", required: false, input: false },
      businessDescription: { type: "string", required: false, input: false },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          // Only "seller" is honoured; anything else (including Google sign-ups, which send no role) becomes "user".
          const role = (user as { role?: unknown }).role === "seller" ? "seller" : "user";
          return {
            data: {
              ...user,
              role,
              isBanned: false,
              ...(role === "seller" ? { sellerStatus: "pending" } : {}),
            },
          };
        },
      },
    },
    session: {
      create: {
        // Banned accounts cannot start a session, so they cannot log in.
        before: async (session) => {
          const userId = (session as { userId?: unknown }).userId;
          if (typeof userId !== "string" || !ObjectId.isValid(userId)) return;
          const account = await db
            .collection("users")
            .findOne({ _id: new ObjectId(userId) }, { projection: { isBanned: 1 } });
          if (account?.isBanned === true) {
            throw new APIError("FORBIDDEN", { message: "Your account has been banned. Please contact support." });
          }
        },
      },
    },
  },
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      const body = (ctx.body ?? {}) as Record<string, unknown>;

      if (ctx.path === "/sign-up/email") {
        if (!PASSWORD_REGEX.test(String(body.password ?? ""))) {
          throw new APIError("BAD_REQUEST", { message: PASSWORD_MESSAGE });
        }
        const name = String(body.name ?? "").trim();
        if (name.length < 2 || name.length > 60) {
          throw new APIError("BAD_REQUEST", { message: "Name must be between 2 and 60 characters" });
        }
        if (!SIGNUP_ROLES.includes(body.role as (typeof SIGNUP_ROLES)[number])) {
          throw new APIError("BAD_REQUEST", { message: "Please choose whether you want to buy or sell" });
        }
      }

      if (ctx.path === "/update-user" && PROTECTED_USER_FIELDS.some((field) => field in body)) {
        throw new APIError("FORBIDDEN", { message: "You are not allowed to change that field" });
      }
    }),
  },
  plugins: [jwt({ jwt: { issuer: baseURL, audience: baseURL, expirationTime: "15m" } }), nextCookies()],
});