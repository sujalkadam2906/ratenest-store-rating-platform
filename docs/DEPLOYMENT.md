# RateNest — Deployment Guide

## 1. Architecture Summary
In production, Express 5 serves both the `/api/*` REST API and the built React SPA (`client/dist`) from a single origin. This keeps `express-session` cookies same-origin (`HttpOnly`, `Secure`, `SameSite=Lax`).

## 2. Environment Variables
Configure the following in production:
- `NODE_ENV=production`
- `PORT=3001` (or platform-assigned port)
- `DATABASE_URL` — PostgreSQL connection string
- `SESSION_SECRET` — Cryptographically random 64+ character secret

## 3. Build & Migration Steps
```bash
npm install
npm run build
npx prisma migrate deploy --schema=server/prisma/schema.prisma
npm run create-admin
npm start
```

## 4. Hosting Recommendations (e.g., Render)
- **Web Service:** Node.js environment, Build Command `npm install && npm run build && npx prisma migrate deploy --schema=server/prisma/schema.prisma`, Start Command `npm start`.
- **Database:** Managed PostgreSQL instance linked via `DATABASE_URL`.
- **Trust Proxy:** Express `app.set('trust proxy', 1)` is enabled in production so `Secure` cookies work behind reverse proxies/TLS termination.

## 5. Status Note
This document provides deployment instructions and configuration. No external paid cloud services have been provisioned.
