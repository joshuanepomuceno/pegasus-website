import "server-only";

/**
 * Minimal client for the Upstash Redis REST API (works on serverless).
 *
 * Reads the variables set by Upstash directly (UPSTASH_REDIS_REST_URL/_TOKEN)
 * or by the Vercel Marketplace integration (KV_REST_API_URL/_TOKEN).
 */

export type RedisConfig = { url: string; token: string };
export type RedisCommand = (string | number)[];

export function getRedisConfig(env: NodeJS.ProcessEnv = process.env): RedisConfig | null {
  const url = env.UPSTASH_REDIS_REST_URL || env.KV_REST_API_URL;
  const token = env.UPSTASH_REDIS_REST_TOKEN || env.KV_REST_API_TOKEN;
  return url && token ? { url: url.replace(/\/+$/, ""), token } : null;
}

async function post(config: RedisConfig, path: string, commands: RedisCommand[]): Promise<unknown[]> {
  const res = await fetch(`${config.url}${path}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${config.token}`, "Content-Type": "application/json" },
    body: JSON.stringify(commands.map((c) => c.map(String))),
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`Redis responded with status ${res.status}`);
  const data = (await res.json()) as { result?: unknown; error?: string }[];
  const failed = data.find((d) => d.error);
  if (failed) throw new Error("Redis command failed");
  return data.map((d) => d.result);
}

/** Runs commands in one round trip (not atomic). */
export function redisPipeline(config: RedisConfig, commands: RedisCommand[]): Promise<unknown[]> {
  return post(config, "/pipeline", commands);
}

/** Runs commands atomically (MULTI/EXEC). */
export function redisTransaction(config: RedisConfig, commands: RedisCommand[]): Promise<unknown[]> {
  return post(config, "/multi-exec", commands);
}
