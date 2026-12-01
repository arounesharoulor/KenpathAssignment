import { createApp } from './app.js';
import { env } from './config/env.js';
import { migrate } from './db/migrate.js';

const app = createApp();

async function start() {
  await migrate();
  app.listen(env.port, () => {
    console.log(`Sweety API listening on http://localhost:${env.port}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
