# Changelog

## [1.0.0] - Production Release
- Deployed RateNest to Render (`https://ratenest-lwgw.onrender.com/`) backed by Neon PostgreSQL (`production` branch).
- Fixed Full Name validation to `2–60` characters across frontend, backend, CLI, and regression tests (allowing names like `"Sujal Sunil Kadam"`).
- Added `render.yaml` Blueprint and `neon.ts` configuration; verified typecheck, unit, integration, Playwright E2E, and live production browser checks.

## [0.1.0] - Initial Release
- Project initialized with documentation-first package (`PRD.md`, `SRS.md`, `ARCHITECTURE.md`, `DATABASE.md`, `API_DOCUMENTATION.md`, `UI_UX_GUIDELINES.md`, `TESTING_STRATEGY.md`, `DEPLOYMENT.md`, `DECISIONS.md`).
- Configured monorepo structure (`client/`, `server/`, `tests/e2e/`) with Prisma 7, Express 5, React 19, Vite 8, and Tailwind CSS 4.
