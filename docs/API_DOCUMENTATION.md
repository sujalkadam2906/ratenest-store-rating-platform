# RateNest — REST API Documentation

All API endpoints are prefixed with `/api`. Responses use JSON. Errors follow `{ error: { code, message, details? } }`.

State-changing requests (`POST`, `PUT`, `PATCH`, `DELETE`) require a valid `Origin` or `Referer` header matching the allowed origin in browser contexts.

## 1. Authentication

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new `NORMAL_USER` account. |
| `POST` | `/api/auth/login` | Public | Authenticate user, set session cookie, return user DTO. |
| `POST` | `/api/auth/logout` | Authenticated | Destroy session and clear cookie. |
| `GET` | `/api/auth/me` | Authenticated | Return current authenticated user DTO. |
| `PATCH` | `/api/auth/password` | Authenticated | Update password after verifying `currentPassword`. |

## 2. System Administrator (`SYSTEM_ADMIN`)

| Method | Endpoint | Query / Body | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/admin/dashboard` | — | Return `{ totalUsers, totalStores, totalRatings }`. |
| `GET` | `/api/admin/stores` | `search`, `name`, `email`, `address`, `unassigned`, `sortBy`, `sortOrder`, `page`, `limit` | Paginated, filtered, sorted store list with overall ratings. |
| `POST` | `/api/admin/stores` | `{ name, email, address }` | Create a new store (initially unassigned). |
| `GET` | `/api/admin/stores/:storeId` | — | Store details, average rating, rating count, assigned owner. |
| `GET` | `/api/admin/users` | `name`, `email`, `address`, `role`, `sortBy`, `sortOrder`, `page`, `limit` | Paginated, filtered, sorted user list (no password hashes). |
| `POST` | `/api/admin/users` | `{ name, email, password, address, role, storeId? }` | Create user; `storeId` required and linked transactionally when `role === 'STORE_OWNER'`. |
| `GET` | `/api/admin/users/:userId` | — | User details; includes store & rating stats if `STORE_OWNER`. |

## 3. Normal User (`NORMAL_USER`)

| Method | Endpoint | Query / Body | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/stores` | `search`, `page`, `limit` | List stores with overall rating, rating count, and current user's rating. |
| `PUT` | `/api/stores/:storeId/my-rating` | `{ score: 1..5 }` | Submit or update the current user's rating for `:storeId`. |

## 4. Store Owner (`STORE_OWNER`)

| Method | Endpoint | Query / Body | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/owner/dashboard` | — | Return assigned store name, average rating, and total ratings. |
| `GET` | `/api/owner/ratings` | `sortBy`, `sortOrder`, `page`, `limit` | Return paginated rating submissions (user name, email, score, date) for the owner's store. |
