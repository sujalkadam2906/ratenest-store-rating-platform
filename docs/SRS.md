# RateNest — Software Requirements Specification (SRS)

## 1. System Overview
RateNest is a full-stack web application built with React 19, TypeScript, Express 5, Prisma 7, and PostgreSQL. It uses cookie-based session authentication (`express-session` + `connect-pg-simple`) served from a single origin in production.

## 2. Functional Requirements

### Authentication & Account
- **FR-001:** Public users can register at `/register` (`POST /api/auth/register`), which always assigns the `NORMAL_USER` role regardless of any role field sent in the request body.
- **FR-002:** All roles authenticate through `/login` (`POST /api/auth/login`) with email and password. No role selector is shown on the login form.
- **FR-003:** Upon login, the backend regenerates the session ID and returns the user profile including `role`. The frontend redirects to `/admin/dashboard`, `/stores`, or `/owner/dashboard`.
- **FR-004:** Authenticated users can fetch their session state (`GET /api/auth/me`) and log out (`POST /api/auth/logout`), which destroys the server session.
- **FR-005:** Authenticated users can change their password (`PATCH /api/auth/password`) after verifying their current password.

### System Administrator (`SYSTEM_ADMIN`)
- **FR-006:** View live platform statistics (`GET /api/admin/dashboard`): Total Users, Total Stores, Total Submitted Ratings.
- **FR-007:** List, search, filter (Name, Email, Address), sort (ascending/descending), and paginate stores (`GET /api/admin/stores`).
- **FR-008:** Create new stores (`POST /api/admin/stores`) with Store Name, Store Email, and Address; stores may initially be unassigned (`ownerId = null`).
- **FR-009:** View store details (`GET /api/admin/stores/:storeId`) including average rating, rating count, and assigned owner.
- **FR-010:** List, filter (Name, Email, Address, Role), sort (ascending/descending), and paginate users (`GET /api/admin/users`).
- **FR-011:** Create users (`POST /api/admin/users`) with role `NORMAL_USER`, `SYSTEM_ADMIN`, or `STORE_OWNER`. When `STORE_OWNER` is selected, an unassigned store must be selected and linked transactionally.
- **FR-012:** View user details (`GET /api/admin/users/:userId`), including associated store and its average rating/count when the user is a `STORE_OWNER`.

### Normal User (`NORMAL_USER`)
- **FR-013:** View all registered stores (`GET /api/stores`) with Store Name, Address, Overall Rating, Rating Count, and the user's own submitted rating.
- **FR-014:** Search stores by Name and Address via backend query parameters.
- **FR-015:** Submit a rating (integer 1–5) for a store or update an existing rating (`PUT /api/stores/:storeId/my-rating`) without creating duplicate records.

### Store Owner (`STORE_OWNER`)
- **FR-016:** View assigned store dashboard (`GET /api/owner/dashboard`) with Store Name, Average Rating, and Total Ratings, resolved strictly from the authenticated user's ID.
- **FR-017:** View rating submissions for their assigned store (`GET /api/owner/ratings`) showing User Name, User Email, Submitted Rating, and Submission Date.

## 3. Validation Requirements (Zod — Shared Frontend & Backend)
- **VR-001 (Name):** Trimmed string, 20 to 60 characters inclusive. Applied to User Name and Store Name.
- **VR-002 (Email):** Trimmed valid email address, normalized to lowercase.
- **VR-003 (Address):** Trimmed string, maximum 400 characters.
- **VR-004 (Password):** 8 to 16 characters, at least 1 uppercase letter (`[A-Z]`), at least 1 special character (`[^A-Za-z0-9]`).
- **VR-005 (Rating):** Integer from 1 to 5 inclusive.

## 4. Non-Functional & Security Requirements
- **NFR-001:** Passwords hashed with `bcrypt` (work factor 12). Password hashes are never returned in API responses.
- **NFR-002:** `HttpOnly`, `SameSite=Lax`, and `Secure` (in production) session cookies stored in PostgreSQL.
- **NFR-003:** Helmet security headers, login rate limiting, request body size limits, and Origin/Referer CSRF protection on state-changing requests.
- **NFR-004:** Strict role-based authorization middleware on every protected endpoint.
- **NFR-005:** Responsive layout supporting 360px, 390px, 768px, 1280px, and 1440px viewports without horizontal overflow.
- **NFR-006:** Accessible semantic HTML, form labels, keyboard navigation, and `prefers-reduced-motion` support.
