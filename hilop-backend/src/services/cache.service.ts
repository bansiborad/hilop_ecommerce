import { getRedis } from '../config/redis';

const PREFIX = 'hilop:';

export async function cacheGet<T>(key: string): Promise<T | null> {
  const redis = getRedis();
  if (!redis) return null;
  const raw = await redis.get(PREFIX + key);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export async function cacheSet(key: string, value: unknown, ttlSec = 300): Promise<void> {
  const redis = getRedis();
  if (!redis) return;
  await redis.set(PREFIX + key, JSON.stringify(value), 'EX', ttlSec);
}

export async function cacheDel(key: string): Promise<void> {
  const redis = getRedis();
  if (!redis) return;
  await redis.del(PREFIX + key);
}
