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

## 5. Live Deployment Status
- **Live URL:** https://ratenest-lwgw.onrender.com/
- **Hosting:** Render Web Service (Free tier, configured via `render.yaml`, single-origin Express 5 serving `client/dist` + `/api`)
- **Database:** Neon PostgreSQL (`production` branch, pooled `DATABASE_URL` with `sslmode=require`)
- **Free-Tier Limitations:** Render free web services spin down after 15 minutes of inactivity (first request after idle takes ~30–50s cold start), and Neon free compute scales to zero when idle.
