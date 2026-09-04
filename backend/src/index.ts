import { createApp } from './app.js';
import { env } from './config/env.js';
import { seed } from './db/seed.js';

async function main(): Promise<void> {
  await seed();
  const app = createApp();
  app.listen(env.PORT, () => {
    console.log(`[backend] Gift Atelier API listening on http://localhost:${env.PORT}`);
  });
}

main().catch((err) => {
  console.error('[backend] startup failed', err);
  process.exit(1);
});
