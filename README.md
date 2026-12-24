# Bechedaw.com (client)

A community marketplace for buying and selling pre-owned goods in Bangladesh.

Buying second-hand through social media groups means unknown sellers, no real search and risky manual payments. Bechedaw.com replaces that with approved sellers, listings checked by an admin, card payments and reviews from real buyers.

This is the website. It also hosts the login system (Better Auth).

| | |
|---|---|
| Live site | https://bechedaw-tasdid.vercel.app |
| Live API | https://bechedaw-api-tasdid.vercel.app |
| API code | [bechedaw-server](https://github.com/tasdid-ahmed/bechedaw-server) |

## Test credentials

| Role | Email | Password |
|---|---|---|
| Admin | admin@bechedaw.com | Test1234 |
| Seller (approved) | seller@bechedaw.com | Test1234 |
| Seller (waiting for approval) | pending@bechedaw.com | Test1234 |
| Buyer | buyer@bechedaw.com | Test1234 |

Stripe runs in test mode. Pay with card `4242 4242 4242 4242`, any future date and any CVC.

## Key features

**For everyone**

- Search by text, category, price, condition and location, with sorting and pages. The filters are in the address, so a search can be shared.
- Listing pages with photos, seller rating, reviews and similar items
- Bechedaw Assistant, an AI helper that finds items by description, budget and area, and answers questions in English or Bangla. It only recommends items that are really for sale.

**Buyers**

- Checkout with Stripe, while the item is held for 30 minutes
- Order tracking, printable receipts, refund requests and payment history
- One review per delivered order
- Wishlist, with an alert when a saved item gets cheaper
- An application form to become a seller

**Sellers**

- Create, edit and delete listings with up to five photos. An admin checks each one.
- Sales, shipping, payments and buying from other sellers
- Revenue, orders and listing numbers with monthly charts

**Admins**

- Approve or reject sellers and listings, feature listings, ban users
- Manage categories, orders, refunds, transactions and reviews
- Each seller's listings and sales, and platform statistics with monthly trends

In-app notifications tell people about approvals, orders, payments and refunds.

## npm packages

| Package | Used for |
|---|---|
| `next` 16 (App Router), `react` 19, `typescript` | The website |
| `tailwindcss` 4, `shadcn`, `radix-ui`, `class-variance-authority`, `cn`, `tw-animate-css` | Styling and accessible components |
| `better-auth`, `@better-auth/mongo-adapter`, `mongodb` | Login, sessions and tokens |
| `react-hook-form`, `@hookform/resolvers`, `zod` | Forms and validation |
| `motion` | Animations |
| `recharts` | Dashboard charts |
| `sonner`, `next-themes` | Toast messages |
| `lucide-react`, `react-icons` | Icons |
| `@vercel/functions` | Database connections on Vercel |

## How it works

```
src/
  app/
    (public)/   Home, listings, categories, checkout, about, contact, terms
    (auth)/     Login and register
    dashboard/  user, seller and admin dashboards
    api/auth/   Better Auth
  components/   Grouped by area: listings, orders, seller, admin, ai and more
  lib/          Login, page guards, API calls, formatting, validation
  hooks/        Data loading
  types/        Shared types
```

- **Pages are protected on the server.** Each dashboard page checks the session and the role before it renders. A wrong role leads to the Unauthorized page, and a seller who is not approved yet sees a status page.
- **The API decides.** The website sends a short-lived token with each request, and the API checks the role again. Changing the page or the request in the browser gives no extra rights.
- **Roles:** visitors can only choose buyer or seller when they register. Admin cannot be chosen, and sellers start as pending.
- **Passwords** are not stored in the `users` collection. Better Auth keeps their hashes in its own `account` collection.

**Good to know**

- The contact form and the newsletter are part of the design only. They send nothing.
- The ID or business document of a seller is stored on ImgBB, where anyone with the link can open it. Use sample documents only.

## Environment variables

Copy `.env.example` to `.env`. `npm run dev` and `npm run build` stop with a clear message if a required variable is missing.

| Name | Required | Purpose |
|---|---|---|
| `BETTER_AUTH_SECRET` | Yes | Random secret, at least 32 characters |
| `BETTER_AUTH_URL` | Yes | This site's own address, with no trailing slash |
| `MONGODB_URI` | Yes | MongoDB connection string, same as the server |
| `MONGODB_DB` | Yes | Database name, same as the server |
| `NEXT_PUBLIC_API_URL` | Yes | The API's address, with no trailing slash |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | No | Prepared for Google login. The site has no button for it yet. |

## Run locally

You need Node.js 22.24 or newer, a MongoDB database, and [bechedaw-server](https://github.com/tasdid-ahmed/bechedaw-server) running on port 5000.

1. Install the packages: `npm install`
2. Copy `.env.example` to `.env` and fill it in. Locally, `BETTER_AUTH_URL` is `http://localhost:3000` and `NEXT_PUBLIC_API_URL` is `http://localhost:5000`.
3. Start the site: `npm run dev`
4. Open http://localhost:3000

The server README explains how to add demo accounts and listings.

Other scripts: `npm run build`, `npm start`, `npm run lint`.

## Deployment (Vercel)

- **Region:** Mumbai (`bom1`), close to the database.
- **Addresses:** `BETTER_AUTH_URL` here must be exactly the same as `CLIENT_URL` on the server, with no trailing slash. Otherwise the API rejects every login token.
- **Deployment Protection:** turn Vercel Authentication off. The API has to reach `/api/auth/jwks` on this site to check login tokens.
- **Secret:** Better Auth encrypts its signing keys in the database with `BETTER_AUTH_SECRET`. Every deployment that shares a database must use the same secret.
- **Changes:** redeploy after changing a variable. `NEXT_PUBLIC_API_URL` is fixed at build time.
