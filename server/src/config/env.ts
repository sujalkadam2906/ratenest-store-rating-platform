import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load root .env if present
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });
dotenv.config();

const nodeEnv = process.env.NODE_ENV ?? 'development';

if (nodeEnv === 'production' && !process.env.SESSION_SECRET) {
  throw new Error('SESSION_SECRET must be set in production');
}

if (nodeEnv === 'production' && !process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL must be set in production');
}

export const env = {
  nodeEnv,
  isProduction: nodeEnv === 'production',
  isTest: nodeEnv === 'test',
  port: Number(process.env.PORT ?? 3001),
  databaseUrl:
    (nodeEnv === 'test' ? process.env.TEST_DATABASE_URL : process.env.DATABASE_URL) ??
    process.env.DATABASE_URL ??
    'postgresql://postgres:postgres@localhost:5432/ratenest?schema=public',
  sessionSecret: process.env.SESSION_SECRET ?? 'ratenest-local-dev-session-secret-change-me',
  frontendUrl: process.env.FRONTEND_URL ?? 'http://localhost:5173',
};
