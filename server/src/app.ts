import express from 'express';
import helmet from 'helmet';
import session from 'express-session';
import connectPgSimple from 'connect-pg-simple';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { env } from './config/env.js';
import { pool } from './lib/prisma.js';
import { csrfOriginCheck } from './middleware/csrf.middleware.js';
import { errorMiddleware } from './middleware/error.middleware.js';
import { authRouter } from './modules/authentication/auth.routes.js';
import { adminRouter } from './modules/admin/admin.routes.js';
import { storesRouter } from './modules/stores/stores.routes.js';
import { ownerRouter } from './modules/owner/owner.routes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PgSession = connectPgSimple(session);

export function createApp() {
  const app = express();

  if (env.isProduction) {
    app.set('trust proxy', 1);
  }

  app.use(
    helmet({
      contentSecurityPolicy: env.isProduction
        ? {
            directives: {
              defaultSrc: ["'self'"],
              styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
              fontSrc: ["'self'", 'https://fonts.gstatic.com'],
              imgSrc: ["'self'", 'data:'],
              scriptSrc: ["'self'"],
            },
          }
        : false,
    }),
  );

  app.use(express.json({ limit: '100kb' }));
  app.use(express.urlencoded({ extended: false, limit: '100kb' }));

  app.use(
    session({
      name: 'ratenest.sid',
      store: new PgSession({
        pool,
        tableName: 'session',
        createTableIfMissing: true,
      }),
      secret: env.sessionSecret,
      resave: false,
      saveUninitialized: false,
      cookie: {
        httpOnly: true,
        secure: env.isProduction,
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000,
      },
    }),
  );

  app.use('/api', csrfOriginCheck);

  app.get('/api/health', (_req, res) => {
    res.status(200).json({ status: 'ok', service: 'ratenest-api' });
  });

  app.use('/api/auth', authRouter);
  app.use('/api/admin', adminRouter);
  app.use('/api/stores', storesRouter);
  app.use('/api/owner', ownerRouter);

  // Serve built React frontend in production (single-origin deployment)
  const clientDistPath = path.resolve(__dirname, '../../client/dist');
  if (env.isProduction && fs.existsSync(clientDistPath)) {
    app.use(express.static(clientDistPath));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(clientDistPath, 'index.html'));
    });
  }

  app.use(errorMiddleware);
  return app;
}
