import dotenv from 'dotenv';
dotenv.config();

import app from './app';
import { config } from './config/env';
import { runMigrations } from './database/migrate';
import { seedDatabase } from './database/seed';

async function bootstrap(): Promise<void> {
  console.log(`[SERVER] Starting in ${config.NODE_ENV} mode`);

  runMigrations();
  await seedDatabase();

  app.listen(config.PORT, () => {
    console.log(`[SERVER] Running on http://localhost:${config.PORT}`);
    console.log(`[SERVER] Health check: http://localhost:${config.PORT}/api/health`);
  });
}

bootstrap().catch((err) => {
  console.error('[SERVER] Failed to start:', err);
  process.exit(1);
});
