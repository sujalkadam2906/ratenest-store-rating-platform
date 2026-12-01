# RateNest — QA Report

## 1. Environment
- **Local:** Windows, Node.js `v26.13.1`, npm `11.20.0`, PostgreSQL `18.6` (`ratenest`, `ratenest_test`)
- **Production:** Render Web Service (`https://ratenest-lwgw.onrender.com/`) + Neon PostgreSQL (`production` branch)
- **Stack Versions Verified:** React `19.3.1`, Vite `8.4.0`, Tailwind CSS `4.3.5`, Express `5.3.0`, Prisma `7.10.1`

## 2. Local Automated Test & Build Results

| Check | Command | Passed | Failed | Skipped | Notes |
| :--- | :--- | :---: | :---: | :---: | :--- |
| Typecheck | `npm run typecheck` | Yes | 0 | 0 | Clean exit code 0 |
| Production Build | `npm run build` | Yes | 0 | 0 | `db:generate` + `vite v8.4.0` (277ms) + `tsc` |
| Server Unit Tests | `npm run test:unit --workspace=server` | 19 | 0 | 0 | Includes `2–60` char Full Name regression tests |
| Client Component Tests | `npm run test --workspace=client` | 3 | 0 | 0 | Includes `RegisterPage` inline validation for `"Sujal Sunil Kadam"` |
| Backend Integration Tests | `npm run test:integration` | 9 | 0 | 0 | All 25 scenarios against isolated `ratenest_test` |
| Playwright E2E Tests | `E2E_RUN_LIVE=1 npm run test:e2e` | 4 | 0 | 0 | Public, Admin, Normal User, Store Owner (390px mobile) |

## 3. Live Production Verification (`https://ratenest-lwgw.onrender.com/`)
Executed via Playwright Chromium against the live Render + Neon deployment after commit `bbd7c11`:
- `/api/health` returned `200 {"status":"ok","service":"ratenest-api"}`.
- Landing page loaded on desktop (`1280x800`) and mobile (`390x844`) with **zero horizontal overflow**.
- `/register` rejected `"A"` inline (`Name must be at least 2 characters`) and accepted `"Sujal Sunil Kadam"` (17 chars).
- `/login` authenticated and redirected to `/stores` with `ratenest.sid` cookie (`httpOnly: true`, `secure: true`, `sameSite: Lax`).
- SPA refresh on `/stores` persisted session; `NORMAL_USER` was blocked from `/admin/dashboard`; logout cleared session.
- Zero uncaught browser JS errors and zero 5xx API responses; temporary QA user was removed from Neon afterward.

## 4. Initial Administrator Status
- Checked Neon `production` database: `0` `SYSTEM_ADMIN` accounts exist yet.
- Provision securely via `npm run create-admin` pointing `DATABASE_URL` to Neon so the admin password is entered privately in the terminal.
