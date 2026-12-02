import "server-only";
import { createHash } from "node:crypto";

/**
 * Rate limiting suitable for serverless deployment.
 *
 * - If UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN are set, a shared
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

function createUpstashRateLimiter(url: string, token: string): RateLimiter {
  const { max, windowSeconds } = RATE_LIMIT;
  return async (identifier) => {
    const key = `ratelimit:contact:${hashIdentifier(identifier)}`;
    const res = await fetch(`${url.replace(/\/+$/, "")}/pipeline`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify([
        ["INCR", key],
        ["EXPIRE", key, String(windowSeconds), "NX"],
        ["TTL", key],
      ]),
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`Rate limit store responded ${res.status}`);
    const data = (await res.json()) as { result: number }[];
    const count = Number(data[0]?.result ?? 0);
    const ttl = Number(data[2]?.result ?? windowSeconds);
    return {
      allowed: count <= max,
      remaining: Math.max(0, max - count),
      retryAfterSeconds: count <= max ? 0 : Math.max(1, ttl),
    };
  };
}

let memoryLimiter: RateLimiter | undefined;

export function getRateLimiter(): RateLimiter {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) return createUpstashRateLimiter(url, token);
  memoryLimiter ??= createMemoryRateLimiter();
  return memoryLimiter;
}
