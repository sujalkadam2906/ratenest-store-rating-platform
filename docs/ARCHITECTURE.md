# RateNest — System Architecture

## 1. Overview
RateNest follows a modular client-server architecture. In development, Vite serves the React 19 SPA on port `5173` and proxies `/api` requests to Express 5 on port `3001`. In production, Express serves both `/api/*` endpoints and the built React static bundle from `client/dist` on a single origin, eliminating cross-origin cookie complexities.

## 2. System Architecture Diagram

```mermaid
flowchart LR
    Browser["Browser (React 19 + Vite + Tailwind 4)"] -->|HTTPS / Same-Origin Cookie| Express["Express 5.3 API Server"]
    Express -->|Helmet, Rate Limit, Origin Check| Middleware["Auth & Role Middleware"]
    Middleware --> Controllers["Route Controllers & Zod Validation"]
    Controllers --> Services["Business Logic Services"]
    Services -->|Prisma 7 + @prisma/adapter-pg| Postgres[("PostgreSQL 18")]
    Express -->|connect-pg-simple| Postgres
```

## 3. Authentication & Session Flow

```mermaid
sequenceDiagram
    participant U as User (Browser)
    participant E as Express API
    participant DB as PostgreSQL

    U->>E: POST /api/auth/login (email, password)
    E->>DB: Find user by normalized lowercase email
    DB-->>E: User record (id, role, passwordHash)
    E->>E: bcrypt.compare(password, passwordHash)
    E->>E: req.session.regenerate()
    E->>DB: Persist session in "session" table
    E-->>U: 200 OK + Set-Cookie (HttpOnly, SameSite=Lax) + User DTO
    U->>U: Redirect by role (/admin/dashboard, /stores, /owner/dashboard)
```

## 4. Role-Based Access Flow

```mermaid
flowchart TD
    Req["Incoming Protected Request"] --> Auth{"req.session.userId exists?"}
    Auth -->|No| R401["401 Unauthorized"]
    Auth -->|Yes| Role{"user.role in allowedRoles?"}
    Role -->|No| R403["403 Forbidden"]
    Role -->|Yes| OwnerCheck{"STORE_OWNER route?"}
    OwnerCheck -->|Yes| Resolve["Resolve Store by ownerId = req.session.userId"]
    OwnerCheck -->|No| Handler["Execute Controller/Service"]
    Resolve --> Handler
```

## 5. Rating Submission / Update Flow

```mermaid
sequenceDiagram
    participant U as Normal User
    participant API as PUT /api/stores/:storeId/my-rating
    participant DB as PostgreSQL

    U->>API: { score: 1..5 }
    API->>API: Verify session + NORMAL_USER role + Zod schema
    API->>DB: Verify store exists
    API->>DB: Upsert Rating on unique (userId, storeId)
    DB-->>API: Saved Rating
    API->>DB: Aggregate AVG(score) & COUNT(*) for store
    DB-->>API: Updated store stats
    API-->>U: 200 OK { rating, storeStats }
```

## 6. Backend Module Structure
Backend modules under `server/src/modules/` follow `Routes -> Controllers -> Services -> Prisma`:
- **Routes:** Define HTTP paths, apply auth/role middleware, and attach validation.
- **Controllers:** Parse validated inputs, invoke services, format HTTP responses.
- **Services:** Encapsulate database queries, transactions, and business rules.
- **Middleware:** `auth.middleware.ts`, `role.middleware.ts`, `csrf.middleware.ts`, `error.middleware.ts`, `rateLimit.middleware.ts`.
