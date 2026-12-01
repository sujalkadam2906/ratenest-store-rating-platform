# RateNest — Product Requirements Document (PRD)

## 1. Project Identity
- **Project Name:** RateNest
- **Tagline:** Find better stores. Share honest ratings.
- **Product Overview:** RateNest is a full-stack web application that enables users to discover registered stores, submit ratings from 1 to 5, and update their existing ratings. It supports role-based access control for System Administrators, Normal Users, and Store Owners.

## 2. Problem Statement
Customers need a straightforward, trustworthy way to discover local or registered stores and share ratings, while store owners need visibility into how customers rate their store, and administrators need centralized oversight of users, stores, and platform activity.

## 3. Product Objectives
- Provide a single, unified authentication experience with role-based routing.
- Enforce strict, consistent input validation across frontend and backend.
- Guarantee one rating per user per store with seamless rating modification.
- Protect administrative and store-owner data through backend role and ownership authorization.
- Deliver a clean, responsive, accessible SaaS-grade user interface.

## 4. Target Users & Roles

| Role | Identifier | Primary Needs |
| :--- | :--- | :--- |
| **System Administrator** | `SYSTEM_ADMIN` | View platform metrics (total users, stores, ratings), add/filter/sort stores and users, assign store owners to unassigned stores, inspect user/store details. |
| **Normal User** | `NORMAL_USER` | Register publicly, browse and search stores by Name and Address, submit 1–5 star ratings, modify existing ratings, update password. |
| **Store Owner** | `STORE_OWNER` | View assigned store's average rating and total ratings, inspect the list of users who rated their store, update password. |

## 5. Core Features & Workflows
1. **Public Landing Page (`/`):** Introduces RateNest, explains how it works in 3 steps, and directs users to `/register` or `/login`.
2. **Shared Authentication (`/login`, `/register`):**
   - Single login form for all roles; backend determines role and frontend redirects to `/admin/dashboard`, `/stores`, or `/owner/dashboard`.
   - Public registration creates `NORMAL_USER` accounts only.
   - Authenticated users can change their password after verifying their current password.
3. **System Administrator Panel (`/admin/*`):**
   - Dashboard with live counts of Total Users, Total Stores, Total Submitted Ratings.
   - Store Management: table with Name, Email, Address, Overall Rating, search/filters, sorting, pagination, Add Store form, and Store Details view.
   - User Management: table with Name, Email, Address, Role, filters (Name, Email, Address, Role), sorting, pagination, Add User form (with conditional unassigned store dropdown when creating a `STORE_OWNER`), and User Details view (showing store & rating metrics for `STORE_OWNER`).
4. **Normal User Directory (`/stores`):**
   - Responsive store list/table displaying Store Name, Address, Overall Rating, User's Submitted Rating, and Submit/Modify Rating controls.
   - Search by Name and Address.
5. **Store Owner Dashboard (`/owner/dashboard`, `/owner/ratings`):**
   - Displays assigned Store Name, Average Rating, Total Ratings, and a table of rating submissions (User Name, User Email, Submitted Rating, Submission Date).

## 6. Mandatory Validation Rules (Assignment Constraints)
- **Name (User & Store):** Minimum 20 characters, Maximum 60 characters.
- **Address:** Maximum 400 characters.
- **Password:** Minimum 8 characters, Maximum 16 characters, at least 1 uppercase letter, at least 1 special character.
- **Email:** Standard email format validation, stored normalized in lowercase.
- **Rating:** Integer between 1 and 5 inclusive.

## 7. Scope

### Included in Scope
- Role-based dashboards for `SYSTEM_ADMIN`, `NORMAL_USER`, and `STORE_OWNER`.
- PostgreSQL relational database with Prisma 7 ORM and migrations.
- Cookie/session-based authentication with CSRF protection and rate limiting.
- Full CRUD/listing/filtering/sorting/pagination as specified.
- Unit, integration, frontend, and Playwright E2E tests.

### Excluded from Scope
- Social/OAuth login (Google, GitHub, etc.).
- Textual review comments, photo uploads, or store replies (ratings are 1–5 integer scores).
- Multi-store ownership per `STORE_OWNER` (strictly 1-to-1 owner-to-store assignment).
- Public self-registration for `SYSTEM_ADMIN` or `STORE_OWNER`.

### Future Scope (Post-Assignment)
- Email verification and password reset via email.
- Optional text reviews alongside star ratings.
- Store categories and geolocation radius search.

## 8. Risks & Mitigations
- **Role Escalation:** Mitigated by ignoring any client-supplied role on `/api/auth/register` and enforcing role middleware on all protected routes.
- **Duplicate Ratings:** Mitigated by PostgreSQL `UNIQUE (userId, storeId)` constraint and transactional upsert logic.
- **Unauthorized Store Access:** Mitigated by resolving `STORE_OWNER` store strictly from `req.session.userId` on the backend.

## 9. Acceptance Criteria
All items listed in Section 27 of the project specification must pass, including real database persistence, matching frontend/backend validations, role isolation, responsive UI, passing automated tests, and verified production build.
