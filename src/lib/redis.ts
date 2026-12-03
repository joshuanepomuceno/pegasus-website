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

/* ------------------------------------------------------------------------ *
 * Command interface used by the inquiry store. Works over the REDIS_URL
 * connection above, or over the Upstash REST API (UPSTASH_REDIS_REST_* or
 * Vercel's KV_REST_API_*) when REDIS_URL is not set.
 * ------------------------------------------------------------------------ */

export type RedisCommand = (string | number)[];

export type RedisCommands = {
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

export function hasRedis(env: NodeJS.ProcessEnv = process.env): boolean {
  return Boolean(getRedisUrl(env) || getRedisRestConfig(env));
}

export function createRestClient(config: RedisRestConfig): RedisCommands {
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

/** Wraps the shared REDIS_URL connection in the command interface. */
export function createConnectionCommands(connect: () => Promise<RedisClient | null> = getRedis): RedisCommands {
  async function run(commands: RedisCommand[], atomic: boolean): Promise<unknown[]> {
    const client = await connect();
    if (!client) throw new Error("Redis is not configured");
    const batch = client.multi();
    for (const command of commands) batch.addCommand(command.map(String));
    const results = (atomic ? await batch.exec() : await batch.execAsPipeline()) as unknown[];
    if (results.some((r) => r instanceof Error)) throw new Error("Redis command failed");
    return results;
  }
  return {
    pipeline: (commands) => run(commands, false),
    transaction: (commands) => run(commands, true),
  };
}

let commands: RedisCommands | null | undefined;

/** Shared command interface, or null when no Redis is configured. */
export function getRedisCommands(): RedisCommands | null {
  if (commands !== undefined) return commands;
  const rest = getRedisRestConfig();
  commands = getRedisUrl() ? createConnectionCommands() : rest ? createRestClient(rest) : null;
  return commands;
}
