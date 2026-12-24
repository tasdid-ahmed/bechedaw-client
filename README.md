# Bechedaw.com (client)

A community marketplace for buying and selling pre-owned goods in Bangladesh. Sellers are verified by an admin before they can sell, and every account has a role: buyer, seller or admin.

This is the website. It also hosts the login system (Better Auth). The REST API lives in [bechedaw-server](https://github.com/tasdid-ahmed/bechedaw-server).

**Live site:** https://bechedaw-tasdid.vercel.app

**Live API:** https://bechedaw-api-tasdid.vercel.app

## Features

Available now:

- Email and password sign-up as a buyer or a seller, with banned accounts blocked at login
- Separate dashboards for buyers, sellers and admins, each protected on the server
- Seller applications: buyers apply, admins approve or reject with a reason
- Admin management of users, sellers and categories
- In-app notifications

Planned: listings with search and filters, Stripe checkout and orders, reviews, wishlist, sales analytics and an AI assistant.

## Stack

- Next.js 16 (App Router), React 19, TypeScript
- Tailwind CSS 4, shadcn/ui (Radix), Motion, Lucide and React Icons, Sonner
- Better Auth with its MongoDB adapter and JWT plugin
- React Hook Form and Zod
- Recharts, date-fns

## Environment variables

| Name | Required | Purpose |
|---|---|---|
| `BETTER_AUTH_SECRET` | Yes | Random secret, at least 32 characters |
| `BETTER_AUTH_URL` | Yes | This site's own address, with no trailing slash |
| `MONGODB_URI` | Yes | MongoDB connection string, same as the server |
| `MONGODB_DB` | Yes | Database name, same as the server |
| `NEXT_PUBLIC_API_URL` | Yes | The server's address, with no trailing slash |
| `GOOGLE_CLIENT_ID` | No | Google login |
| `GOOGLE_CLIENT_SECRET` | No | Google login |

`npm run dev` and `npm run build` stop with a clear message if a required variable is missing or an address is malformed.

## Run locally

You need Node.js 22.24 or newer, a MongoDB database, and [bechedaw-server](https://github.com/tasdid-ahmed/bechedaw-server) running on port 5000.

1. Install the packages: `npm install`
2. Copy `.env.example` to `.env` and fill it in. Locally, `BETTER_AUTH_URL` is `http://localhost:3000` and `NEXT_PUBLIC_API_URL` is `http://localhost:5000`.
3. Start the site: `npm run dev`
4. Open http://localhost:3000

Other scripts: `npm run build`, `npm start`, `npm run lint`.

## Deployment (Vercel)

- **Region:** set the function region to Mumbai (`bom1`).
- **Addresses:** `BETTER_AUTH_URL` here must be exactly the same as `CLIENT_URL` on the server, with no trailing slash. Otherwise the API rejects every login token.
- **Deployment Protection:** turn Vercel Authentication off. The server has to reach `/api/auth/jwks` on this site to check login tokens.
- **Secret:** Better Auth encrypts its signing keys in the database with `BETTER_AUTH_SECRET`. Every deployment that shares a database must use the same secret.
- **Changes:** redeploy after changing any variable. `NEXT_PUBLIC_API_URL` is fixed at build time.

## Test credentials

| Role | Email | Password |
|---|---|---|
| Admin | admin@bechedaw.com | Test1234 |
| Seller (approved) | seller@bechedaw.com | Test1234 |
| Seller (pending approval) | pending@bechedaw.com | Test1234 |
| Buyer | buyer@bechedaw.com | Test1234 |
