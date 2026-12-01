# RateNest — Testing Strategy

## 1. Test Pyramid
1. **Backend Unit Tests (Vitest):**
   - Zod validation schemas (Name 20–60, Email, Address ≤400, Password 8–16 with uppercase + special char, Rating 1–5).
   - Rating average calculation and edge cases (0 ratings -> `null`).
   - Role authorization middleware and ownership helpers.
2. **Backend Integration Tests (Vitest + Supertest):**
   - Executed against an isolated PostgreSQL test database (`TEST_DATABASE_URL`), never the production or development database.
   - Covers all 25 integration scenarios: registration role-enforcement, login/logout, password change, admin store/user creation, duplicate owner assignment prevention, search/filter/sort/pagination, rating upsert & duplicate prevention, owner isolation, and role-based access denial.
3. **Frontend Component Tests (Vitest + React Testing Library):**
   - Form validation rendering, auth state redirects, role-based navigation, star rating input/update, loading/empty/error states.
4. **End-to-End Tests (Playwright):**
   - Full browser flows for Normal User, System Administrator, and Store Owner across desktop and mobile viewports.

## 2. Commands
- `npm test` — Run backend and frontend unit/component tests.
- `npm run test:integration` — Run backend integration tests against `TEST_DATABASE_URL`.
- `npm run test:e2e` — Run Playwright E2E suite.
