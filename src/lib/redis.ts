import "server-only";
import { createClient } from "redis";

/**
 * Shared Redis connection for the Redis store connected in Vercel
 * (Storage → REDIS_URL). Used for rate limiting and sales rep statistics.
 *
 * Returns null when REDIS_URL is not set, so every caller has a fallback.
 * The connection is reused across requests on a warm serverless instance.
 * The URL contains a password: never log it or error messages that may echo it.
 */

export type RedisClient = ReturnType<typeof createClient>;

const globalForRedis = globalThis as unknown as { __pegasusRedis?: Promise<RedisClient> };

export function getRedisUrl(env: NodeJS.ProcessEnv = process.env): string | null {
  const url = env.REDIS_URL?.trim();
  return url && /^rediss?:\/\//.test(url) ? url : null;
}

export function isRedisConfigured(): boolean {
  return getRedisUrl() !== null;
}

export async function getRedis(): Promise<RedisClient | null> {
  const url = getRedisUrl();
  if (!url) return null;

  if (!globalForRedis.__pegasusRedis) {
    const client = createClient({
      url,
      socket: {
        connectTimeout: 3000,
        // Give up after a few quick retries; the next request starts a fresh connection.
        reconnectStrategy: (retries) => (retries > 3 ? false : Math.min(retries * 200, 1000)),
      },
    });
    const reset = () => {
      globalForRedis.__pegasusRedis = undefined;
    };
    client.on("error", () => console.error("[redis] connection error"));
    client.on("end", reset);
    globalForRedis.__pegasusRedis = client.connect().then(
      () => client,
      (error: unknown) => {
        reset();
        throw new Error("Could not connect to Redis", { cause: error });
      },
    );
  }
  return globalForRedis.__pegasusRedis;
}
