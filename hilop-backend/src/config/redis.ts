import Redis from 'ioredis';
import { env } from './env';
import { logger } from '../utils/logger';

let client: Redis | null = null;

export async function initRedis(): Promise<void> {
  if (!env.REDIS_URL) {
    logger.warn('REDIS_URL not set — caching disabled');
    return;
  }
  client = new Redis(env.REDIS_URL, { maxRetriesPerRequest: 3, lazyConnect: true });
  client.on('error', (e) => logger.error('Redis error', e));
  await client.connect().catch(() => {
    logger.warn('Redis connect failed — continuing without cache');
    client = null;
  });
  if (client?.status === 'ready') {
    logger.info('Redis connected');
  }
}

export function getRedis(): Redis | null {
  return client;
}
