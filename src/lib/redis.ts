import "server-only";
import Redis from "ioredis";

/**
 * Redis access for rate limiting and inquiry storage. Two connection styles:
 *
 * - REDIS_URL (e.g. rediss://default:<password>@<name>.upstash.io:6379), which
 *   is what the Vercel Marketplace Upstash integration may provide. Uses a
 *   regular Redis connection (TLS for rediss://).
 * - The Upstash REST API: UPSTASH_REDIS_REST_URL/_TOKEN, or the Vercel
 *   integration's KV_REST_API_URL/_TOKEN. Preferred when present.
 *
 * Secrets in these variables are never logged.
 */

export type RedisCommand = (string | number)[];

export type RedisClient = {
  /** Runs commands in one round trip (not atomic). */
  pipeline(commands: RedisCommand[]): Promise<unknown[]>;
  /** Runs commands atomically (MULTI/EXEC). */
  transaction(commands: RedisCommand[]): Promise<unknown[]>;
};

export type RedisRestConfig = { url: string; token: string };

export function getRedisRestConfig(env: NodeJS.ProcessEnv = process.env): RedisRestConfig | null {
  const url = env.UPSTASH_REDIS_REST_URL || env.KV_REST_API_URL;
  const token = env.UPSTASH_REDIS_REST_TOKEN || env.KV_REST_API_TOKEN;
  return url && token ? { url: url.replace(/\/+$/, ""), token } : null;
}

export function getRedisUrl(env: NodeJS.ProcessEnv = process.env): string | null {
  const url = env.REDIS_URL || env.KV_URL;
  return url && /^rediss?:\/\//.test(url) ? url : null;
}

export function hasRedis(env: NodeJS.ProcessEnv = process.env): boolean {
  return Boolean(getRedisRestConfig(env) || getRedisUrl(env));
}

export function createRestClient(config: RedisRestConfig): RedisClient {
  async function post(path: string, commands: RedisCommand[]): Promise<unknown[]> {
    const res = await fetch(`${config.url}${path}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${config.token}`, "Content-Type": "application/json" },
      body: JSON.stringify(commands.map((c) => c.map(String))),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) throw new Error(`Redis responded with status ${res.status}`);
    const data = (await res.json()) as { result?: unknown; error?: string }[];
    if (data.some((d) => d.error)) throw new Error("Redis command failed");
    return data.map((d) => d.result);
  }
  return {
    pipeline: (commands) => post("/pipeline", commands),
    transaction: (commands) => post("/multi-exec", commands),
  };
}

function unwrap(results: [Error | null, unknown][] | null): unknown[] {
  if (!results) throw new Error("Redis transaction was aborted");
  if (results.some(([error]) => error)) throw new Error("Redis command failed");
  return results.map(([, value]) => value);
}

export function createUrlClient(url: string): RedisClient {
  const redis = new Redis(url, {
    connectTimeout: 10_000,
    maxRetriesPerRequest: 2,
    // Upstash and other managed Redis close idle connections; reconnect quietly.
    retryStrategy: (times) => Math.min(times * 200, 2_000),
  });
  // Without a listener, connection errors would crash the process. Never log the URL.
  redis.on("error", (error: Error & { code?: string }) => {
    console.error("[redis] connection error:", error.code ?? error.name);
  });
  // `call` sends any command as written (ioredis's array form needs lowercase method names).
  async function run(batch: ReturnType<Redis["pipeline"]>, commands: RedisCommand[]) {
    for (const [name, ...args] of commands) batch.call(String(name), ...args.map(String));
    return unwrap(await batch.exec());
  }
  return {
    pipeline: (commands) => run(redis.pipeline(), commands),
    transaction: (commands) => run(redis.multi(), commands),
  };
}

let client: RedisClient | null | undefined;

/** Shared client for this server instance, or null when Redis is not configured. */
export function getRedis(): RedisClient | null {
  if (client !== undefined) return client;
  const rest = getRedisRestConfig();
  const url = getRedisUrl();
  client = rest ? createRestClient(rest) : url ? createUrlClient(url) : null;
  return client;
}
