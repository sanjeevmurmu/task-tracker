import { getRedisClient } from "../config/redis";
import { env } from "../config/env";

export const CACHE_KEYS = {
  userTasks: (userId: string, suffix = "") =>
    `tasks:user:${userId}${suffix ? `:${suffix}` : ""}`,
};

export const cacheGet = async <T>(key: string): Promise<T | null> => {
  try {
    const data = await getRedisClient().get(key);
    if (!data) return null;
    return JSON.parse(data) as T;
  } catch {
    return null; // Fail
  }
};

export const cacheSet = async (
  key: string,
  value: unknown,
  ttl = env.cacheTtl
): Promise<void> => {
  try {
    await getRedisClient().setex(key, ttl, JSON.stringify(value));
  } catch {
    // Fail silently
  }
};

export const cacheDelete = async (pattern: string): Promise<void> => {
  try {
    const client = getRedisClient();
    const keys = await client.keys(pattern);
    if (keys.length > 0) {
      await client.del(...keys);
    }
  } catch {
    // Fail gracefully
  }
};

export const invalidateUserTasksCache = async (userId: string): Promise<void> => {
  await cacheDelete(`tasks:user:${userId}*`);
};
