# RateNest

**Find better stores. Share honest ratings.**

RateNest is a full-stack store-rating platform where users discover registered stores, submit 1–5 star ratings, and update their ratings over time. It supports three distinct roles: **System Administrator**, **Normal User**, and **Store Owner**.

## Features
- **Public Landing Page:** Clear introduction and onboarding to registration/login.
- **Unified Authentication:** Shared login with role-based redirects, PostgreSQL-backed sessions, CSRF origin checks, login rate limiting, and password updates.
- **System Administrator Panel:** Live platform statistics, store & user management with server-side filtering, sorting, and pagination, and transactional store-owner assignment.
- **Normal User Directory:** Store search by name and address, overall rating display, and 1–5 star rating submission/modification.
- **Store Owner Dashboard:** Store average rating, total ratings, and a table of rating submissions for the owner's assigned store.

## Technology Stack
- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS 4, React Router, TanStack Query, TanStack Table, React Hook Form, Zod, Lucide React
- **Backend:** Node.js, Express 5, TypeScript, Zod, Helmet, `express-session`, `connect-pg-simple`, `bcrypt`
- **Database:** PostgreSQL, Prisma 7 (`@prisma/adapter-pg`, `pg`)
- **Testing:** Vitest, Supertest, React Testing Library, Playwright

## Project Structure
```text
RateNest/
├── client/          # React + Vite frontend
├── server/          # Express 5 + Prisma 7 backend
├── tests/e2e/       # Playwright end-to-end tests
├── docs/            # SRS, Architecture, Database, API, UI/UX, QA & Deployment docs
├── docker-compose.yml
├── .env.example
└── package.json
```

## Prerequisites
- Node.js 22+ / 24 LTS
- npm 10+
- PostgreSQL 15+ (or Docker)

## Setup & Installation
1. Copy `.env.example` to `.env` and configure `DATABASE_URL` and `SESSION_SECRET`:
   ```bash
   cp .env.example .env
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. (Optional) Start PostgreSQL via Docker Compose:
   ```bash
   docker compose up -d
   ```
4. Run database migrations and generate Prisma Client:
   ```bash
   npm run db:migrate
   ```
5. Create the initial System Administrator (password is prompted securely in the terminal):
   ```bash
   npm run create-admin
   ```

## Running the Application
- **Development (frontend + backend):**
  ```bash
  npm run dev
  ```
- **Production Build & Start:**
  ```bash
  npm run build
  npm start
  ```

## Testing
- **Unit & Component Tests:** `npm test`
- **Backend Integration Tests (requires `TEST_DATABASE_URL`):** `npm run test:integration`
- **Playwright E2E Tests:** `npm run test:e2e`

## Documentation
- [Product Requirements (PRD)](./PRD.md)
- [Software Requirements (SRS)](./docs/SRS.md)
- [Architecture](./docs/ARCHITECTURE.md)
- [Database Design](./docs/DATABASE.md)
- [API Documentation](./docs/API_DOCUMENTATION.md)
- [UI/UX Guidelines](./docs/UI_UX_GUIDELINES.md)
- [Testing Strategy](./docs/TESTING_STRATEGY.md)
- [Deployment Guide](./docs/DEPLOYMENT.md)
- [Decisions Log](./DECISIONS.md)
