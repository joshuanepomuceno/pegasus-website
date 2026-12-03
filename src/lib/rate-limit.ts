import "server-only";
import { createHash } from "node:crypto";
import { getRedisConfig, redisPipeline, type RedisConfig } from "@/lib/redis";

/**
 * Rate limiting suitable for serverless deployment.
 *
 * - If Upstash Redis is configured (UPSTASH_REDIS_REST_* or KV_REST_API_*), a shared
 *   fixed-window counter in Upstash Redis is used (consistent across instances).
 * - Otherwise an in-memory limiter is used. On serverless platforms this is
 *   best-effort only (per warm instance); configure Upstash for production.
 *
 * Client identifiers are hashed before use; raw IP addresses are not stored.
 */

export type RateLimitResult = { allowed: boolean; remaining: number; retryAfterSeconds: number };

export type RateLimiter = (identifier: string) => Promise<RateLimitResult>;

export const RATE_LIMIT = { max: 5, windowSeconds: 600 } as const;

export function hashIdentifier(identifier: string): string {
  return createHash("sha256").update(`pegasus-contact:${identifier}`).digest("hex").slice(0, 32);
}

export function createMemoryRateLimiter(
  max: number = RATE_LIMIT.max,
  windowSeconds: number = RATE_LIMIT.windowSeconds,
  now: () => number = Date.now,
): RateLimiter {
  const hits = new Map<string, { count: number; resetAt: number }>();
  return async (identifier) => {
    const key = hashIdentifier(identifier);
    const t = now();
    // Opportunistic cleanup so the map cannot grow without bound.
    if (hits.size > 5000) {
      for (const [k, v] of hits) if (v.resetAt <= t) hits.delete(k);
    }
    const entry = hits.get(key);
    if (!entry || entry.resetAt <= t) {
      hits.set(key, { count: 1, resetAt: t + windowSeconds * 1000 });
      return { allowed: true, remaining: max - 1, retryAfterSeconds: 0 };
    }
    entry.count += 1;
    const retryAfterSeconds = Math.ceil((entry.resetAt - t) / 1000);
    return {
      allowed: entry.count <= max,
      remaining: Math.max(0, max - entry.count),
      retryAfterSeconds: entry.count <= max ? 0 : retryAfterSeconds,
    };
  };
}

function createRedisRateLimiter(config: RedisConfig): RateLimiter {
  const { max, windowSeconds } = RATE_LIMIT;
  return async (identifier) => {
    const key = `ratelimit:contact:${hashIdentifier(identifier)}`;
    const [countRaw, , ttlRaw] = await redisPipeline(config, [
      ["INCR", key],
      ["EXPIRE", key, windowSeconds, "NX"],
      ["TTL", key],
    ]);
    const count = Number(countRaw ?? 0);
    const ttl = Number(ttlRaw ?? windowSeconds);
    return {
      allowed: count <= max,
      remaining: Math.max(0, max - count),
      retryAfterSeconds: count <= max ? 0 : Math.max(1, ttl),
    };
  };
}

let memoryLimiter: RateLimiter | undefined;

export function getRateLimiter(): RateLimiter {
  const redis = getRedisConfig();
  if (redis) return createRedisRateLimiter(redis);
  memoryLimiter ??= createMemoryRateLimiter();
  return memoryLimiter;
}
