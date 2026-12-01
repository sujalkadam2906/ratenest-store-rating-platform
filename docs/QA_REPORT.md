# RateNest — QA Report

## 1. Environment
- **OS:** Windows
- **Node.js:** v26.13.1
- **npm:** 11.20.0
- **PostgreSQL:** 18.6 (`ratenest` and `ratenest_test` databases verified)
- **Stack Versions Verified:** React `19.3.1`, Vite `8.4.0`, Tailwind CSS `4.3.5`, Express `5.3.0`, Prisma `7.10.1`

## 2. Verification Checklist
- [x] PostgreSQL connectivity (`DATABASE_URL` & `TEST_DATABASE_URL`) — Passed
- [x] Prisma migrations (`20261201000000_init` on `ratenest` and `ratenest_test`) — Passed
- [x] Backend & Frontend TypeScript typecheck (`npm run typecheck`) — Passed
- [x] Production build (`npm run build`) — Passed (`vite v8.4.0` + `tsc`)
- [x] Backend unit tests (`npm run test:unit --workspace=server`) — 18/18 Passed
- [x] Frontend component tests (`npm run test --workspace=client`) — 3/3 Passed
- [x] Backend integration tests (`npm run test:integration`) — 9/9 Passed (isolated `ratenest_test` DB)
- [x] Playwright E2E & Browser QA (`npm run test:e2e`) — 4/4 Passed across all 3 roles (`SYSTEM_ADMIN`, `NORMAL_USER`, `STORE_OWNER`), including mobile viewport (`390x844`) overflow check and uncaught error check.

## 3. Execution Results

| Check | Command | Passed | Failed | Skipped | Notes |
| :--- | :--- | :---: | :---: | :---: | :--- |
| Typecheck | `npm run typecheck` | Yes | 0 | 0 | Clean exit code 0 |
| Production Build | `npm run build` | Yes | 0 | 0 | `vite v8.4.0` + `tsc` |
| Server Unit Tests | `npm run test:unit --workspace=server` | 18 | 0 | 0 | `validation.test.ts` (15), `authorization.test.ts` (3) |
| Client Component Tests | `npm run test --workspace=client` | 3 | 0 | 0 | `Components.test.tsx` (3) |
| Backend Integration Tests | `npm run test:integration` | 9 | 0 | 0 | All 25 scenarios against `ratenest_test` |
| Playwright E2E Tests | `E2E_RUN_LIVE=1 npm run test:e2e` | 4 | 0 | 0 | Landing, Admin, Normal User, Store Owner (390px mobile) |

## 4. Issues Found & Fixed During Final Verification
1. `server/prisma/migrations/20261201000000_init/migration.sql` was missing the initial `CREATE TABLE` DDL from `prisma migrate diff` — regenerated full schema SQL with `CHECK (score >= 1 AND score <= 5)` and applied cleanly to both `ratenest` and `ratenest_test`.
2. `server/tests/integration/api.test.ts` loaded `env` before `dotenv` resolved root `.env` — added explicit root `.env` loading and `NODE_ENV='test'` at the top of `api.test.ts`.
3. `tests/e2e/ratenest.spec.ts` imported `PrismaClient` from an ESM TypeScript file under a CommonJS root — replaced test setup/teardown with `pg.Pool` + `bcrypt`, and tightened Playwright strict-mode locators.

## 5. Notes
- Initial `SYSTEM_ADMIN` creation on the development database (`ratenest`) is performed interactively via `npm run create-admin` so the administrator password is entered privately in the terminal and never stored in code or logs.
