import Redis from "ioredis";

/**
 * Redis client factory. Prefer a single shared connection in Node server;
 * for serverless, consider Upstash REST or connection pooling.
 */
function createRedis(): Redis | null {
  const url = process.env.REDIS_URL;
  if (!url) {
    if (process.env.NODE_ENV === "development") {
      console.warn("[redis] REDIS_URL not set; caching disabled.");
    }
    return null;
  }
  return new Redis(url, { maxRetriesPerRequest: 2, lazyConnect: true });
}

const globalForRedis = globalThis as unknown as { redis: Redis | null | undefined };

export const redis: Redis | null =
  globalForRedis.redis !== undefined ? globalForRedis.redis : createRedis();

if (process.env.NODE_ENV !== "production") {
  globalForRedis.redis = redis;
}
