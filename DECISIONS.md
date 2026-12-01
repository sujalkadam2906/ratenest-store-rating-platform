# RateNest — Architecture & Engineering Decisions

## 1. React 19 + Vite & Express 5
- **Context:** Assignment requires a modern React frontend and Express.js backend with TypeScript.
- **Decision:** Separate `client/` (React 19, Vite, Tailwind 4, TanStack Query/Table) and `server/` (Express 5, TypeScript, Zod) packages in a single repository.
- **Reason:** Clear separation of concerns, fast Vite HMR in development, and clean single-origin static serving in production.

## 2. PostgreSQL + Prisma 7 (`@prisma/adapter-pg`)
- **Context:** Relational data with strict uniqueness, foreign key, and `CHECK` constraints.
- **Decision:** PostgreSQL with Prisma 7 stable (`prisma@7`, `@prisma/client@7`, `@prisma/adapter-pg`, `pg`, `prisma.config.ts`).
- **Reason:** Prisma 7 provides type-safe queries while `prisma.config.ts` and the `pg` driver adapter cleanly support ESM TypeScript and PostgreSQL connection pooling.

## 3. Session-Based Authentication with PostgreSQL Store
- **Context:** Need secure authentication without storing tokens in `localStorage`.
- **Decision:** `express-session` backed by `connect-pg-simple` with `HttpOnly`, `SameSite=Lax`, and `Secure` (in production) cookies, plus `Origin`/`Referer` verification for CSRF protection.
- **Reason:** Prevents XSS token theft, supports server-side session revocation on logout, and persists sessions across server restarts.

## 4. Single-Origin Production Serving
- **Context:** Cookie-based auth across different origins introduces CORS and third-party cookie friction.
- **Decision:** Express serves `client/dist` in production.
- **Reason:** Same-origin cookies work reliably across all browsers with minimal configuration.

## 5. Rating Uniqueness & Upsert
- **Context:** Normal users can submit one rating per store and modify it later.
- **Decision:** Composite `UNIQUE (userId, storeId)` constraint in PostgreSQL and `prisma.rating.upsert` in `PUT /api/stores/:storeId/my-rating`.
- **Reason:** Guarantees at most one rating per user per store even under concurrent requests.

## 6. Store Owner 1-to-1 Relationship
- **Context:** A store owner is associated with a single store, and a store can have at most one owner.
- **Decision:** Nullable unique `ownerId` on `stores` referencing `users(id)`, assigned inside a Prisma `$transaction` when creating a `STORE_OWNER`.
- **Reason:** Enforces 1-to-1 ownership at the database level and prevents race conditions during admin assignment.
