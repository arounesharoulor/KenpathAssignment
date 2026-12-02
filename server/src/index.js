import { createApp } from './app.js';
import { env } from './config/env.js';
import { migrate } from './db/migrate.js';

const app = createApp();

async function start() {
  let dbTarget = `${env.db.host}:${env.db.port} (DATABASE_URL not set)`;
  if (env.databaseUrl) {
    try {
      dbTarget = new URL(env.databaseUrl).host;
    } catch {
      dbTarget = 'invalid DATABASE_URL format';
    }
  }
  console.log(`Connecting to PostgreSQL at: ${dbTarget}`);

  await migrate();
  app.listen(env.port, () => {
    console.log(`Sweety API listening on http://localhost:${env.port}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
