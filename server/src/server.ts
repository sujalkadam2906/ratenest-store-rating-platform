import { createApp } from './app.js';
import { env } from './config/env.js';
import { pool } from './lib/prisma.js';

const app = createApp();

const server = app.listen(env.port, () => {
  console.log(`RateNest API server listening on http://localhost:${env.port} (${env.nodeEnv})`);
});

async function shutdown() {
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
