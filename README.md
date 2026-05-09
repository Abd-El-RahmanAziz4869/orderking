# OrderKing — Food Delivery Platform

A simplified, production-ready food delivery web platform for restaurants.

**Stack**

- Frontend: **Nuxt 4 / Vue 3** (`<script setup>` + Composition API)
- Styling: **Tailwind CSS** (no UI libraries)
- Backend: **NestJS** (modular architecture)
- Database: **PostgreSQL**
- ORM: **Prisma**
- Auth: **Supabase Auth** + JWT validation in a NestJS Guard
- Language: **TypeScript** end-to-end
- CI/CD: **GitHub Actions** (lint + build on push to `main`)

---

## Repository layout

```
orderking/
├── backend/                 # NestJS API
│   ├── prisma/              # Prisma schema + seed
│   └── src/
│       ├── auth/            # Supabase JWT guard + decorators
│       ├── common/          # Shared utilities
│       ├── prisma/          # PrismaService
│       ├── restaurants/     # Restaurants module
│       ├── menu/            # Menu items module
│       ├── orders/          # Orders module
│       └── main.ts
├── frontend/                # Nuxt 4 app
│   ├── app/
│   │   ├── components/
│   │   ├── composables/     # useCart, useApi, useOrderRealtime
│   │   ├── layouts/
│   │   ├── pages/           # /, /cart, /orders/[id], /orders/[id]/track
│   │   ├── plugins/         # supabase.client.ts
│   │   └── app.vue
│   ├── nuxt.config.ts
│   └── tailwind.config.ts
├── .github/workflows/ci.yml # Lint + build on push to main
└── README.md
```

---

## Quick start (local dev)

### 0. Prerequisites

- Node.js **20+**
- npm **10+**
- A running **PostgreSQL 14+** instance
- A free **Supabase** project (only Auth is required)

### 1. Clone & install

```bash
git clone <this-repo> orderking
cd orderking
```

Install both apps:

```bash
cd backend && npm install
cd ../frontend && npm install
```

### 2. Configure environment variables

**`backend/.env`**

```env
# Postgres
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/orderking?schema=public"

# Supabase (used to validate incoming JWTs and to publish realtime broadcasts)
SUPABASE_URL="https://YOUR-PROJECT.supabase.co"
SUPABASE_JWT_SECRET="YOUR-SUPABASE-JWT-SECRET"
SUPABASE_ANON_KEY="YOUR-SUPABASE-ANON-KEY"

# App
PORT=3001
CORS_ORIGIN="http://localhost:3000"
```

> - `SUPABASE_JWT_SECRET` is at **Project Settings → API → JWT Settings → JWT Secret** (a long opaque string — *not* the `sb_secret_…` API key).
> - `SUPABASE_ANON_KEY` is at **Project Settings → API → Project API Keys → anon / public** (or any publishable key). The backend uses it solely to publish broadcasts.

**`frontend/.env`**

```env
NUXT_PUBLIC_API_BASE="http://localhost:3001"
NUXT_PUBLIC_SUPABASE_URL="https://YOUR-PROJECT.supabase.co"
NUXT_PUBLIC_SUPABASE_ANON_KEY="YOUR-SUPABASE-ANON-KEY"
```

### 3. Run database migrations + seed

```bash
cd backend
npx prisma migrate dev --name init
npm run db:seed
```

This creates the schema and seeds two demo restaurants with menu items across multiple categories.

### 4. Run both apps

In two terminals:

```bash
# terminal 1
cd backend && npm run start:dev    # http://localhost:3001

# terminal 2
cd frontend && npm run dev         # http://localhost:3000
```

Open http://localhost:3000 — you'll land on the menu page.

---

## API overview

All endpoints are prefixed with `/api`.

| Method | Path                      | Auth     | Description                            |
| ------ | ------------------------- | -------- | -------------------------------------- |
| GET    | `/api/restaurants`        | Public   | List restaurants                       |
| GET    | `/api/menu-items`         | Public   | List menu items (`?category=`, `?restaurantId=`) |
| GET    | `/api/menu-items/categories` | Public | Distinct categories                  |
| POST   | `/api/orders`             | Optional | Place an order (mock payment)          |
| GET    | `/api/orders/:id`         | Optional | Get order + status                     |
| PATCH  | `/api/orders/:id/status`  | **JWT**  | Update order status (restaurant staff) |

`POST /api/orders` accepts an optional `Authorization: Bearer <supabase-jwt>` — when present, the order is linked to the authenticated user. The status-update endpoint is fully protected by the Supabase JWT guard.

---

## Bonus features included

- **Order tracking page** at `/orders/:id/track` with **real-time** status updates via **Supabase Realtime**, using two complementary mechanisms:
  - **Broadcast** — NestJS publishes a `status` event on the `order:<id>` channel over HTTPS/WSS whenever an order is created or its status changes. Works on any network (port 443) regardless of where Postgres lives.
  - **Postgres Changes** — Frontend also subscribes to `UPDATE` events on the `Order` row, which fires when the API writes directly to Supabase Postgres.

  Whichever mechanism delivers first wins. A polling fallback (8s interval) kicks in only if neither WebSocket connects within 3 seconds.
- **Category filter** on the menu page (chip-style pills, scrollable on mobile).
- **Optimistic UI updates** on cart actions — every `add`/`remove`/`setQuantity` mutation updates state immediately and returns a rollback closure for callers.

---

## Scripts

**Backend**

| Script           | Purpose                                |
| ---------------- | -------------------------------------- |
| `npm run start:dev` | Hot-reload dev server               |
| `npm run build`     | Compile to `dist/`                  |
| `npm run lint`      | ESLint                              |
| `npm run db:seed`   | Seed demo data                      |
| `npx prisma studio` | Visual DB browser                   |

**Frontend**

| Script         | Purpose            |
| -------------- | ------------------ |
| `npm run dev`  | Nuxt dev server    |
| `npm run build`| Production build   |
| `npm run lint` | ESLint             |

---

## Assumptions

- Customers may place orders **with or without** an account; the JWT guard is enforced only on staff-style mutations (`PATCH /orders/:id/status`).
- "Mock payment" means the order is created with status `CONFIRMED` immediately and a synthetic `paymentRef` is stored — no external gateway is called.
- For Supabase Realtime to push order updates, enable Realtime on the `Order` table in the Supabase dashboard (Database → Replication). The frontend gracefully polls if Realtime is unavailable.
- Tailwind v3 is used (the most stable choice as of writing) with Nuxt 4's `app/` directory.
