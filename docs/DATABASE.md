# RateNest — Database Design

## 1. Database Technology
- **DBMS:** PostgreSQL
- **ORM:** Prisma 7 (`prisma@7`, `@prisma/client@7`, `@prisma/adapter-pg`, `pg`)
- **Primary Keys:** UUID (`@id @default(uuid()) @db.Uuid`)

## 2. Entity-Relationship Diagram

```mermaid
erDiagram
    User ||--o| Store : "owns (optional 1:1)"
    User ||--o{ Rating : "submits"
    Store ||--o{ Rating : "receives"

    User {
        uuid id PK
        string name "20-60 chars"
        string email UK "lowercase"
        string passwordHash
        string address "max 400 chars"
        enum role "SYSTEM_ADMIN | NORMAL_USER | STORE_OWNER"
        datetime createdAt
        datetime updatedAt
    }

    Store {
        uuid id PK
        string name "20-60 chars"
        string email UK "lowercase"
        string address "max 400 chars"
        uuid ownerId FK "nullable, unique"
        datetime createdAt
        datetime updatedAt
    }

    Rating {
        uuid id PK
        uuid userId FK
        uuid storeId FK
        int score "CHECK (1..5)"
        datetime createdAt
        datetime updatedAt
    }
```

## 3. Tables & Constraints
1. **`users`**
   - `email`: `UNIQUE`, stored in normalized lowercase.
   - `role`: PostgreSQL enum `Role` (`SYSTEM_ADMIN`, `NORMAL_USER`, `STORE_OWNER`).
   - Indexes on `role`, `name`, `email`.
2. **`stores`**
   - `email`: `UNIQUE`, stored in normalized lowercase.
   - `ownerId`: `UUID`, nullable, `UNIQUE` foreign key referencing `users(id)` (`ON DELETE SET NULL`), enforcing that a store owner can own at most one store and a store can have at most one owner.
   - Indexes on `name`, `email`.
3. **`ratings`**
   - `userId`: `UUID` foreign key referencing `users(id)` (`ON DELETE CASCADE`).
   - `storeId`: `UUID` foreign key referencing `stores(id)` (`ON DELETE CASCADE`).
   - `score`: `INTEGER` with database `CHECK (score >= 1 AND score <= 5)` added in Prisma migration SQL.
   - Composite `UNIQUE (userId, storeId)` preventing duplicate ratings per user per store.
   - Indexes on `storeId` and `userId`.
4. **`session`**
   - Managed by `connect-pg-simple` for PostgreSQL-backed `express-session` storage.

## 4. Rating Calculation Logic
- Overall rating is computed via SQL aggregation (`AVG(score)` and `COUNT(id)`) grouped by `storeId`.
- Stores with zero ratings return `averageRating: null` and `ratingCount: 0` so unrated stores are clearly distinguished from 1-star stores.

## 5. Migrations
All schema changes are managed exclusively through `prisma migrate dev` / `prisma migrate deploy` in `server/prisma/migrations/`.
