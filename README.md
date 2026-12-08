# VALEN & CO. — Full-Stack Next.js E-Commerce Application

A production-grade, full-stack e-commerce application built with **Next.js App Router**, **TypeScript**, **Tailwind CSS**, **MongoDB + Mongoose**, **Auth.js (NextAuth v5)**, **Zustand**, **React Hook Form**, and **Zod**, operating exclusively on **Cash on Delivery (COD)**.

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Features](#features)
3. [Technology Stack](#technology-stack)
4. [Folder Structure](#folder-structure)
5. [Installation Instructions](#installation-instructions)
6. [Environment Variables](#environment-variables)
7. [MongoDB Setup](#mongodb-setup)
8. [Google OAuth Setup](#google-oauth-setup)
9. [Seed Instructions & Admin Test Credentials](#seed-instructions--admin-test-credentials)
10. [Order Transition Table](#order-transition-table)
11. [Revenue Calculation Rules](#revenue-calculation-rules)
12. [Zustand State Management](#zustand-state-management)
13. [Cart Synchronization Flow](#cart-synchronization-flow)
14. [API Route Handlers](#api-route-handlers)
15. [Screenshots](#screenshots)
16. [Deployment Instructions](#deployment-instructions)

---

## Project Overview

VALEN & CO. separates the shopping experience into two tailored interfaces:

- **Customer Storefront (`/`, `/products`, `/categories`, `/wishlist`, `/cart`, `/checkout`, `/orders`)**: Editorial luxury storefront featuring ISR-cached product detail pages, URL-synchronized catalog filtering, guest & authenticated cart persistence, Cash on Delivery checkout, order timeline tracking, and verified-purchase product reviews.
- **Admin Operations Console (`/admin`, `/admin/orders`, `/admin/products`)**: Role-protected administrative interface featuring MongoDB aggregation analytics, net revenue ledger cards, inventory CRUD with soft deletion when orders reference a product, and strict order state-machine transitions.

---

## Features

### Customer Storefront
- Responsive header with search, wishlist badge, slide-over bag drawer, and account menu
- Curated homepage with Hero CTA, Department categories, Featured Essentials, Editorial promo banner, and New Arrivals
- Full catalog (`/products`) with keyword search, category/subcategory/brand/price-range filters, sorting (`newest`, `price-asc`, `price-desc`, `rating`), and server-side pagination via URL search parameters
- Dynamic category & subcategory pages (`/categories`, `/categories/[...slug]`) backed directly by MongoDB
- Product details (`/products/[id]`) with multi-image gallery, variant stock tracking, quantity selector, out-of-stock button protection, wishlist toggle, related products, and verified purchase reviews
- Verified purchase review system (1–5 stars, Zod-validated comments, one review per user per product, edit/delete own review, automatic product rating recalculation)
- Static informational pages: `/about`, `/contact`, `/terms`

### Authentication & Security
- Auth.js v5 (`next-auth`) with JWT sessions containing `user.id` and `user.role`
- Email/password registration and login with `bcrypt` hashing (cost factor 12)
- Google OAuth 2.0 integration
- Edge middleware + Server Action / Route Handler verification (`requireAuthenticatedUser`, `requireAdminUser`)
- Privilege escalation protection: public registration and OAuth always assign `USER`; only `scripts/seed.ts` or controlled DB operations create `ADMIN`

### Cart, Wishlist, Checkout & Orders
- Zustand `persist` stores for Cart and Wishlist (`src/lib/stores/cart.store.ts`, `src/lib/stores/wishlist.store.ts`)
- Bidirectional MongoDB cart synchronization on login, cart changes, and logout
- Cash on Delivery checkout (`/checkout`) with React Hook Form + Zod validation
- Server-side price lookup, stock verification, atomic stock deduction, and transaction fallback
- Customer order tracking (`/orders`, `/orders/[id]`, `/orders/[id]/success`) with status timeline, cancellation (`PENDING`/`CONFIRMED`), and 7-day post-delivery return requests

### Admin Dashboard
- Real-time MongoDB aggregation KPIs (total, pending, confirmed/shipped, delivered, cancelled/rejected, pending return requests, total products, total customers, low-stock products)
- Net Revenue Ledger cards (Today, Yesterday, This Week, Last Week)
- Product CRUD (`/admin/products`, `/admin/products/new`, `/admin/products/[id]/edit`) with variant builder, multi-image URLs, and soft delete when orders reference a product
- Order management (`/admin/orders`, `/admin/orders/[id]`) defaulting to `PENDING` orders, status tabs, order/email search, confirmation dialogs, and reason validation

---

## Technology Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js (App Router), React 19, TypeScript |
| Styling | Tailwind CSS v4, Lucide Icons |
| Database | MongoDB Atlas + Mongoose ODM |
| Authentication | Auth.js / NextAuth v5 (Credentials + Google OAuth) + bcrypt |
| Client State | Zustand (`persist` middleware) |
| Forms & Validation | React Hook Form + Zod |
| Backend Mutations | Next.js Server Actions + App Router Route Handlers |

---

## Folder Structure

```text
├── .gitignore
├── README.md
├── database/
│   └── product.json
└── app/
    ├── .env.example
    ├── next.config.ts
    ├── package.json
    ├── tsconfig.json
    ├── scripts/
    │   └── seed.ts
    └── src/
        ├── actions/
        ├── app/
        ├── components/
        ├── hooks/
        ├── lib/
        ├── models/
        ├── types/
        └── proxy.ts
```

---

## Installation Instructions

```bash
# 1. Enter the Next.js application directory
cd app

# 2. Install dependencies
npm install

# 3. Create environment file
cp .env.example .env.local

# 4. Configure variables inside app/.env.local (see Environment Variables below)

# 5. Seed products and initial admin user (reads ../database/product.json)
npm run seed

# 6. Start development server
npm run dev
```

---

## Environment Variables

Create `.env.local` (never commit this file) using `.env.example` as reference:

| Variable | Required | Description |
| --- | --- | --- |
| `MONGODB_URI` | Yes | MongoDB Atlas or local MongoDB connection string |
| `AUTH_SECRET` | Yes | Random 32+ byte secret (`openssl rand -base64 32`) |
| `NEXTAUTH_URL` | Yes | Base URL of app (e.g. `http://localhost:3000`) |
| `AUTH_GOOGLE_ID` | Optional | Google OAuth 2.0 Client ID |
| `AUTH_GOOGLE_SECRET` | Optional | Google OAuth 2.0 Client Secret |
| `ADMIN_NAME` | Seed | Display name for seeded admin account |
| `ADMIN_EMAIL` | Seed | Email for seeded admin account |
| `ADMIN_PASSWORD` | Seed | Password for seeded admin account |
| `NEXT_PUBLIC_APP_NAME` | Optional | Storefront display name |
| `NEXT_PUBLIC_APP_URL` | Optional | Public storefront base URL |

---

## MongoDB Setup

1. Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/atlas) (recommended, supports multi-document ACID transactions via replica set).
2. Create a database user and allow network access (e.g., `0.0.0.0/0` for development or your server IP).
3. Copy the connection string into `MONGODB_URI` in `.env.local`:
   ```
   MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/valen_ecommerce?retryWrites=true&w=majority
   ```
4. Mongoose connection caching (`src/lib/db.ts`) prevents connection exhaustion during Next.js hot reloads.

---

## Google OAuth Setup

1. Open [Google Cloud Console](https://console.cloud.google.com/) and create or select a project.
2. Navigate to **APIs & Services > Credentials > Create Credentials > OAuth client ID**.
3. Choose **Web application**.
4. Add Authorized JavaScript origins:
   - `http://localhost:3000`
5. Add Authorized redirect URIs:
   - `http://localhost:3000/api/auth/callback/google`
   - `https://your-domain.com/api/auth/callback/google` (production)
6. Paste Client ID and Client Secret into `AUTH_GOOGLE_ID` and `AUTH_GOOGLE_SECRET` in `.env.local`.

---

## Seed Instructions & Admin Test Credentials

Run the idempotent seed script (`scripts/seed.ts`):

```bash
npm run seed
```

- Imports all 24 curated products from `product.json` (skips any slug already present).
- Creates the initial `ADMIN` account (skips if email already exists).

Default admin credentials (overridable via `ADMIN_EMAIL` / `ADMIN_PASSWORD` in `.env.local`):

- **Email:** `admin@valenstore.com`
- **Password:** `Admin@123456`

> Change these credentials via environment variables before deploying to production.

---

## Order Transition Table

All UI controls, Server Actions, and API routes share the exact transition map in `src/lib/order-status.ts`:

| Current Status | Allowed Next Statuses | Actor | Reason Required | Side Effects |
| --- | --- | --- | --- | --- |
| `PENDING` | `CONFIRMED` | Admin | No | Status history appended |
| `PENDING` | `REJECTED` | Admin | Yes | Stock restored + history |
| `PENDING` | `CANCELLED` | Customer | Yes | Stock restored + history |
| `CONFIRMED` | `SHIPPED` | Admin | No | Status history appended |
| `CONFIRMED` | `REJECTED` | Admin | Yes | Stock restored + history |
| `CONFIRMED` | `CANCELLED` | Customer | Yes | Stock restored + history |
| `SHIPPED` | `DELIVERED` | Admin | No | Sets `deliveredAt`, creates positive `SALE` revenue entry |
| `DELIVERED` | `RETURN_REQUESTED` | Customer | Yes | Allowed within 7 days of `deliveredAt` |
| `RETURN_REQUESTED` | `RETURNED` | Admin | Yes | Stock restored, creates negative `REFUND` revenue entry |
| `RETURN_REQUESTED` | `RETURN_REJECTED` | Admin | Yes | Status history appended |
| `CANCELLED`, `REJECTED`, `RETURNED`, `RETURN_REJECTED` | None (Terminal) | — | — | Locked |

Concurrent invalid updates are blocked with an atomic Mongoose precondition `{ _id, status: currentStatus }`.

---

## Revenue Calculation Rules

Revenue analytics are backed by the `RevenueEntry` ledger model (`src/models/RevenueEntry.ts`) and aggregated in `src/lib/services/stats.service.ts` using date helpers in `src/lib/date-ranges.ts`:

- **`DELIVERED` order**: Inserts a `SALE` entry with `+order.total`.
- **`RETURNED` order**: Inserts a `REFUND` entry with `-order.total`.
- **`PENDING`, `CONFIRMED`, `SHIPPED`, `CANCELLED`, `REJECTED`**: Never counted as revenue.
- **Duplicate Prevention**: Enforced via a unique compound index `{ orderId: 1, type: 1 }` and atomic `$setOnInsert` upserts.

---

## Zustand State Management

- **Cart Store (`src/lib/stores/cart.store.ts`)**: Persists guest cart in `localStorage` under `valen-cart-storage`, prevents duplicate `productId + variant` entries, enforces available stock caps, exposes `hasHydrated` for SSR-safe rendering, and controls the slide-over bag drawer.
- **Wishlist Store (`src/lib/stores/wishlist.store.ts`)**: Persists wishlisted products in `localStorage` under `valen-wishlist-storage` with `toggleItem`, `isWishlisted`, `addItem`, and `removeItem`.

---

## Cart Synchronization Flow

1. **Guest Browsing**: Cart items live in `localStorage` via Zustand `persist`.
2. **Guest -> Login**: `CartSyncProvider` detects authentication (`session.user.id`) after Zustand hydration and sends guest items to `PUT /api/cart` with `mode: "merge"`.
3. **Server Merge**: `cart.service.ts` combines existing MongoDB cart items + guest items by `productId + variant`, validates active status (`isActive && !isDeleted`), clamps quantities to live stock, saves to MongoDB, and returns the sanitized cart.
4. **Local Replacement**: Client replaces local Zustand state with the merged MongoDB cart and records the synced user ID in `sessionStorage` so page refreshes hydrate directly from `GET /api/cart` without double-counting.
5. **Authenticated Edits**: Mutations through `useCartActions` update Zustand and sync to MongoDB via `PUT /api/cart` (`mode: "replace"`).
6. **Logout**: Clears `localStorage` cart and `sessionStorage` sync key while retaining the user's cart safely in MongoDB for their next sign-in.

---

## API Route Handlers

| Method & Path | Access | Purpose |
| --- | --- | --- |
| `GET /api/products` | Public | Filter, search, sort, and paginate catalog |
| `POST /api/products` | Admin | Create product |
| `GET /api/products/[id]` | Public | Fetch product by ID or slug |
| `PUT / PATCH /api/products/[id]` | Admin | Update product |
| `DELETE /api/products/[id]` | Admin | Delete or soft-delete referenced product |
| `GET /api/products/[id]/reviews` | Public / Optional Auth | Fetch reviews & eligibility |
| `GET / PUT /api/cart` | Authenticated | Read or merge/replace user cart |
| `GET /api/orders` | Authenticated / Admin | Fetch user orders (or all orders for Admin) |
| `GET / PATCH /api/orders/[id]` | Owner / Admin | Fetch order or execute valid transition |
| `GET /api/admin/stats` | Admin | Aggregated KPIs & revenue ledger |

---

## Screenshots

- **Customer Storefront Home** — Hero editorial showcase, category tiles, featured & new arrival grids (`/`).
- **Catalog & Filters** — URL-driven search, category, brand, price range, and pagination (`/products`).
- **Product Detail & Verified Reviews** — Variant stock selector, gallery, and verified buyer reviews (`/products/[id]`).
- **COD Checkout & Order Timeline** — React Hook Form + Zod checkout and interactive order status history (`/checkout`, `/orders/[id]`).
- **Admin Operations Console** — Revenue cards, KPI aggregations, order workflow controls, and product CRUD (`/admin`).

---

## Deployment Instructions

1. Push repository to GitHub.
2. Import project in **Vercel** (or compatible Node.js host).
3. Configure all required Environment Variables (`MONGODB_URI`, `AUTH_SECRET`, `NEXTAUTH_URL`, `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`).
4. Add your production callback URL (`https://your-domain.com/api/auth/callback/google`) in Google Cloud Console.
5. Run `npm run build` and `npm run seed` against your production MongoDB Atlas database.
