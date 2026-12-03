import "server-only";
import { cache } from "react";
import { getRedis, type RedisClient } from "@/lib/redis";
import { fileReps, repSchema, type SalesRep } from "@/lib/sales";

/**
 * Where the live rep list comes from.
 *
 * With Redis (REDIS_URL): reps are stored in Redis and edited on
 * /admin/sales. The first time, Redis is filled from src/content/sales-reps.ts.
 * Without Redis: reps come from src/content/sales-reps.ts (read-only).
 *
 * Keys:
 *   sales:reps          hash  id → rep JSON
 *   sales:reps:seeded   flag  set once the file has been copied in
 *   sales:reps:log      list  recent changes (newest first, max 200)
 *   sales:photo:<id>    hash  { type, data (base64) }
 */

export const REPS_KEY = "sales:reps";
export const SEEDED_KEY = "sales:reps:seeded";
export const LOG_KEY = "sales:reps:log";
export const photoKey = (id: string) => `sales:photo:${id}`;

export const MAX_PHOTO_BYTES = 300 * 1024;
const LOG_LENGTH = 200;

export type RepSource = "redis" | "file";
export type RepList = { reps: SalesRep[]; source: RepSource; error?: boolean };

export type ChangeLogEntry = { at: string; action: string; repId: string; name: string };

function parseReps(raw: Record<string, string>): SalesRep[] {
  const reps: SalesRep[] = [];
  for (const [id, json] of Object.entries(raw)) {
    try {
      const parsed = repSchema.safeParse(JSON.parse(json));
      if (parsed.success) reps.push(parsed.data as SalesRep);
      else console.error(`[sales-repo] skipping invalid rep ${id}`);
    } catch {
      console.error(`[sales-repo] skipping unreadable rep ${id}`);
    }
  }
  return reps.sort((a, b) => `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`));
}

export async function logChange(client: RedisClient, action: string, rep: Pick<SalesRep, "id" | "firstName" | "lastName">) {
  const entry: ChangeLogEntry = { at: new Date().toISOString(), action, repId: rep.id, name: `${rep.firstName} ${rep.lastName}` };
  await client.lPush(LOG_KEY, JSON.stringify(entry));
  await client.lTrim(LOG_KEY, 0, LOG_LENGTH - 1);
}

/** Reads the rep list from a given Redis client, seeding it from the file the first time. */
export async function loadRepsFrom(client: RedisClient, seed: SalesRep[] = fileReps): Promise<SalesRep[]> {
  let raw = await client.hGetAll(REPS_KEY);
  if (Object.keys(raw).length === 0 && seed.length > 0 && !(await client.exists(SEEDED_KEY))) {
    // HSETNX is safe if two requests seed at the same moment; the flag stops
    // re-seeding after every rep has been deleted on purpose.
    for (const rep of seed) {
      if (await client.hSetNX(REPS_KEY, rep.id, JSON.stringify(rep))) await logChange(client, "imported from sales-reps.ts", rep);
    }
    await client.set(SEEDED_KEY, new Date().toISOString());
    raw = await client.hGetAll(REPS_KEY);
  }
  return parseReps(raw);
}

/**
 * The live rep list, de-duplicated within a request. If Redis is configured
 * but unreachable, falls back to the file so pages still render.
 */
export const listReps = cache(async (): Promise<RepList> => {
  let client: RedisClient | null;
  try {
    client = await getRedis();
  } catch {
    console.error("[sales-repo] Redis unavailable, using sales-reps.ts");
    return { reps: fileReps, source: "file", error: true };
  }
  if (!client) return { reps: fileReps, source: "file" };
  try {
    return { reps: await loadRepsFrom(client), source: "redis" };
  } catch {
    console.error("[sales-repo] could not read reps, using sales-reps.ts");
    return { reps: fileReps, source: "file", error: true };
  }
});

export async function getRepFrom(client: RedisClient, id: string): Promise<SalesRep | null> {
  const json = await client.hGet(REPS_KEY, id);
  if (!json) return null;
  const parsed = repSchema.safeParse(JSON.parse(json));
  return parsed.success ? (parsed.data as SalesRep) : null;
}

export async function saveRepTo(client: RedisClient, rep: SalesRep): Promise<void> {
  const parsed = repSchema.parse(rep);
  await client.hSet(REPS_KEY, rep.id, JSON.stringify(parsed));
}

export async function deleteRepFrom(client: RedisClient, id: string): Promise<void> {
  await client.hDel(REPS_KEY, id);
  await client.del(photoKey(id));
}

export type StoredPhoto = { type: "image/jpeg" | "image/png"; bytes: Buffer };

/** Accepts only JPEG or PNG data within the size limit; returns null otherwise. */
export function decodePhoto(dataUrl: string): StoredPhoto | null {
  const match = /^data:(image\/(?:jpeg|png));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl.trim());
  if (!match) return null;
  const bytes = Buffer.from(match[2], "base64");
  if (bytes.length === 0 || bytes.length > MAX_PHOTO_BYTES) return null;
  const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const isPng = bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  if (match[1] === "image/jpeg" && isJpeg) return { type: "image/jpeg", bytes };
  if (match[1] === "image/png" && isPng) return { type: "image/png", bytes };
  return null;
}

export async function savePhotoTo(client: RedisClient, id: string, photo: StoredPhoto): Promise<void> {
  await client.hSet(photoKey(id), { type: photo.type, data: photo.bytes.toString("base64") });
}

export async function getPhotoFrom(client: RedisClient, id: string): Promise<StoredPhoto | null> {
  const stored = await client.hGetAll(photoKey(id));
  if (!stored.data || (stored.type !== "image/jpeg" && stored.type !== "image/png")) return null;
  return { type: stored.type, bytes: Buffer.from(stored.data, "base64") };
}

export async function getChangeLogFrom(client: RedisClient, limit = 20): Promise<ChangeLogEntry[]> {
  const raw = await client.lRange(LOG_KEY, 0, limit - 1);
  return raw.flatMap((line) => {
    try {
      return [JSON.parse(line) as ChangeLogEntry];
    } catch {
      return [];
    }
  });
}
