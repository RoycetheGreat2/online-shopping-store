# Tech stack and architectural decisions

This document explains **what** the online shopping store is built with and **why** each choice was made. It reflects the codebase as of the time it was written; dependencies listed in `package.json` but not imported in `src/` are called out separately.

---

## Core framework

### Next.js 14 (App Router)

**What:** React framework with file-based routing, layouts, and server-first rendering.

**Why:**

- **Server Components by default** keep database and auth logic on the server, shrinking the client bundle and avoiding accidental secret leaks.
- **Layouts (`layout.tsx`)** give a single place for header/footer and providers without prop drilling.
- **Route handlers** (e.g. `/auth/callback`) integrate cleanly with OAuth/code exchange flows.
- **Middleware** runs at the edge of the request for session refresh and lightweight cross-cutting behavior.
- **Production story** is strong on Vercel and similar hosts (ISR, streaming, image optimization).

### React 18

**What:** UI library.

**Why:** Standard ecosystem fit with Next.js; **client components** are used only where browser state or third-party libraries require them (forms, menus, charts).

### TypeScript

**What:** Typed JavaScript across the app.

**Why:** Catches mistakes across **Prisma models**, **server actions**, and **props** early; improves refactors and onboarding.

---

## Styling and UI

### Tailwind CSS

**What:** Utility-first CSS.

**Why:** Fast iteration, consistent spacing/typography, and a **single dark + gold** brand system without maintaining large hand-written CSS files. Works well with **RSC** (no runtime CSS-in-JS cost).

### `tailwind-merge` + `clsx`

**What:** Utilities to combine class names and resolve Tailwind conflicts.

**Why:** Conditional styling in components (e.g. buttons) stays readable and avoids duplicate or conflicting utilities.

### `tailwindcss-animate`

**What:** Animation utilities used in parts of the UI.

**Why:** Lightweight motion (e.g. menus) without pulling in a full animation library for simple cases.

### `lucide-react`

**What:** Icon set.

**Why:** Tree-shakeable icons consistent with a modern React stack.

### `class-variance-authority` (CVA)

**What:** Pattern for variant-based component styles (in `package.json`).

**Why:** Often paired with Tailwind for design systems; use where you introduce repeated variant props.

### Custom global styles (`globals.css`)

**What:** CSS variables for theme tokens, base body styles, **`lux-image-fade`** keyframe for product imagery.

**Why:** Central place for **brand colors** and shared animation that shouldn’t be duplicated in every component.

---

## Data and persistence

### PostgreSQL (via Supabase or any Postgres host)

**What:** Relational database.

**Why:** **ACID transactions** for checkout and inventory; **relational model** for users, carts, orders, and line items; mature tooling.

### Prisma

**What:** ORM and migration tool (`schema.prisma`, `prisma migrate` / `db push`).

**Why:**

- **Type-safe queries** aligned with the schema.
- **Migrations** for evolving production databases.
- **Dual URLs** pattern: pooled `DATABASE_URL` for the app, `DIRECT_URL` for migrations—common with **Supabase connection pooling**.

**Why not raw SQL everywhere:** Speed of development and safety for most CRUD; drop to `$queryRaw` only if needed.

---

## Authentication

### Supabase Auth

**What:** Hosted authentication (email/password, extensible to OAuth).

**Why:** Offloads password hashing, email flows, and token issuance; integrates with the same vendor as Supabase Postgres if you use both.

### `@supabase/ssr` + `@supabase/supabase-js`

**What:** Supabase client factories for **browser** and **server** (cookies).

**Why:** Next.js App Router requires **cookie-based** session propagation so Server Components and middleware see the same user. The SSR package implements the recommended **get/set cookie** wiring.

### Prisma `User` row keyed by Supabase user id

**What:** `User.id` stores the Supabase Auth **UUID**; upsert on login/callback.

**Why:** **One stable foreign key** for `Order.userId`, `Cart.userId`, and admin checks—no duplicate “auth user” vs “app user” ids to reconcile.

### Role sync and preservation

**What:** On upsert, `role` is taken from JWT `app_metadata` when present; when absent, the **existing Prisma `role` is kept**.

**Why:** Prevents every sign-in from **wiping `ADMIN`** if Supabase metadata doesn’t set `role`—a common pitfall when admin is set only in the database.

### Full-page navigation after sign-out

**What:** `window.location.assign("/")` after `signOut()` in client menus/buttons.

**Why:** Ensures **cleared auth cookies** are visible to the next server render; `router.refresh()` alone can leave the header showing a stale session on some setups.

---

## Application patterns

### Server Actions (`"use server"`)

**What:** Mutations invoked from forms and client handlers (cart, admin, auth sync).

**Why:** Colocated with the UI, no hand-written REST layer for simple flows; **`revalidatePath`** keeps lists and counts fresh.

### Route Handler: `/auth/callback`

**What:** Exchanges OAuth code for session, upserts user, merges guest cart.

**Why:** Redirect-based OAuth needs a **server** endpoint with cookie write access; keeps secrets off the client.

### Middleware

**What:** Supabase session refresh + anonymous **cart session** cookie when missing.

**Why:** Short-lived access tokens stay fresh; **guest `sessionId`** enables merging a pre-login cart into the user cart.

### Cart model (user + optional `sessionId`)

**What:** `Cart` may be tied to `userId` and/or `sessionId` (see Prisma schema).

**Why:** Supports **logged-in-only add** while still allowing a **guest cart** to exist until merge after auth.

### Protected cart operations

**What:** Server actions check `getUser()`; unauthenticated add redirects to login with `next` query.

**Why:** Business rule: no anonymous checkout path for adding lines; keeps cart ownership clear.

### Checkout: Prisma `$transaction` + conditional inventory update

**What:** Single transaction: verify lines, **`updateMany`** inventory rows only if `quantity >= line.quantity`, create order, clear cart.

**Why:** **Prevents overselling** under concurrency—the slower request gets a failed update count and a controlled error instead of negative stock.

### Order line snapshots

**What:** `OrderItem` stores `titleSnapshot`, `unitPriceCents`, etc.

**Why:** Historical orders stay accurate if product title or price changes later.

### Admin authorization

**What:** `isAdminUser()` checks session + Prisma `User.role === ADMIN`; admin layout redirects others.

**Why:** **Defense in depth**—UI hidden for non-admins, server actions also throw if not admin.

### ISR / caching hints

**What:** e.g. `revalidate` on product pages.

**Why:** Reduces database load for relatively stable catalog pages while allowing periodic refresh.

### Next.js `Image`

**What:** Optimized images with `sizes` and remote patterns as configured.

**Why:** Performance and layout stability; **`object-contain`** in the product hero preserves artwork framing.

---

## Analytics and visualization

### Recharts

**What:** React charting for the admin sales-over-time graph.

**Why:** Works in client components, good defaults for **LineChart**, **Tooltip**, **Legend**—no separate analytics backend for a demo-grade dashboard.

### Aggregations in `order.service.ts`

**What:** Prisma queries for paid orders, daily buckets (UTC), etc.

**Why:** Keeps logic next to the schema; easy to test and change (e.g. extend date range).

---

## Supporting libraries and optional infrastructure

### TanStack Query (`@tanstack/react-query`)

**What:** Client data fetching/caching (provider in `layout`).

**Why:** Ready for future client-heavy features; not required for the server-first cart/catalog flow.

### Redis (`ioredis`, `src/lib/redis.ts`)

**What:** Optional Redis client when `REDIS_URL` is set.

**Why:** Hook for **rate limiting, caching, or sessions** without blocking the app if Redis is absent.

### Zod / NextAuth (in `package.json`)

**What:** Validation library and alternate auth framework.

**Why:** May be **planned or legacy**; not referenced in `src/` at documentation time—safe to remove if unused, or adopt for input validation / alternate auth.

---

## Security and configuration notes

- **Environment variables** for database URLs, Supabase keys, and optional Redis—never commit `.env` or `.env.local`.
- **Supabase redirect URLs** must include production and preview domains for OAuth/email links.
- **Admin** should rely on **both** DB role and, if desired, Supabase `app_metadata.role` for consistency across environments.

---

## Deployment (high level)

1. **Host:** e.g. Vercel for Next.js.
2. **Database:** Supabase Postgres (or any Postgres) with **pooled** app URL + **direct** migrate URL.
3. **Env:** Set all `NEXT_PUBLIC_*` and server secrets in the host dashboard.
4. **Migrations:** Run `prisma migrate deploy` against production (or your chosen workflow).
5. **Auth:** Align Supabase **Site URL** and **redirect URLs** with the deployed origin.

---

## Summary table

| Layer            | Choice              | Primary reason                                      |
| ---------------- | ------------------- | --------------------------------------------------- |
| Framework        | Next.js App Router  | RSC, layouts, middleware, deployment ergonomics     |
| Language         | TypeScript          | Safety with Prisma and growing codebase             |
| UI               | Tailwind            | Speed + consistent luxury UI                        |
| DB               | PostgreSQL          | Relational + transactional checkout                 |
| ORM              | Prisma              | Types + migrations                                  |
| Auth             | Supabase Auth       | Hosted auth + SSR cookie integration                |
| Identity link    | `User.id` = auth id | Stable joins for cart/orders                        |
| Mutations        | Server Actions      | Simple server mutations from UI                     |
| Concurrency      | Transactional stock | No oversell under parallel checkout                 |
| Admin charts     | Recharts            | Client-side visualization without extra backend     |

---

*If you change the stack, update this file so future contributors understand the intent behind each layer.*
