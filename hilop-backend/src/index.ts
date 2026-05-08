import http from 'node:http';
import { createApp } from './app';
import { env } from './config/env';
import { connectDatabase } from './config/database';
import { initSocket } from './sockets/index';
import { logger } from './utils/logger';
import { initRedis } from './config/redis';

async function bootstrap(): Promise<void> {
  await connectDatabase();
  await initRedis();

  const app = createApp();
  const server = http.createServer(app);

  initSocket(server);

  server.listen(env.PORT, () => {
    logger.info(`Hilop API listening on :${env.PORT}`, { env: env.NODE_ENV });
  });

  const shutdown = (signal: string) => {
    logger.warn(`Received ${signal}, shutting down gracefully`);
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(1), 10_000).unref();
  };
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

bootstrap().catch((err) => {
  logger.error('Fatal bootstrap error', err);
  process.exit(1);
});
