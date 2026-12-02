import "server-only";
import { getRedis } from "@/lib/redis";
import type { Via } from "@/lib/sales-tokens";

/**
 * Per-rep funnel counters in Redis. Counts only — no names, emails, IP
 * addresses or message contents are stored.
 *
 * One hash per day (Philippine time): sales:stats:<YYYY-MM-DD>
 *   field "<repId>|<event>" → count
 * Each day's hash expires after STATS_RETENTION_DAYS.
 */

export const salesEvents = ["scan_qr", "scan_nfc", "scan_link", "view", "vcard", "inquiry"] as const;
export type SalesEvent = (typeof salesEvents)[number];
export type EventCounts = Record<SalesEvent, number>;

export const STATS_TIME_ZONE = "Asia/Manila";
export const STATS_RETENTION_DAYS = 400;

/** Minimal Redis surface used here; satisfied by the node-redis client. */
export type StatsStore = {
  hIncrBy(key: string, field: string, increment: number): Promise<unknown>;
  expire(key: string, seconds: number): Promise<unknown>;
  hGetAll(key: string): Promise<Record<string, string>>;
};

const defaultStore = getRedis as unknown as () => Promise<StatsStore | null>;

export function scanEvent(via: Via): SalesEvent {
  return `scan_${via}`;
}

export function emptyCounts(): EventCounts {
  return { scan_qr: 0, scan_nfc: 0, scan_link: 0, view: 0, vcard: 0, inquiry: 0 };
}

/** Calendar day in Philippine time, e.g. "2026-12-02". */
export function dayKey(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: STATS_TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
}

export function statsKey(day: string): string {
  return `sales:stats:${day}`;
}

/** The last `count` days, oldest first, ending today. */
export function recentDays(count: number, now: Date = new Date()): string[] {
  const days: string[] = [];
  for (let i = count - 1; i >= 0; i -= 1) days.push(dayKey(new Date(now.getTime() - i * 86_400_000)));
  return [...new Set(days)];
}

/**
 * Adds 1 to a rep's counter for today. Never throws: statistics must not
 * break a customer's visit. Call it inside `after()` so it doesn't delay the response.
 */
export async function recordSalesEvent(
  repId: string,
  event: SalesEvent,
  options: { getStore?: () => Promise<StatsStore | null>; now?: Date } = {},
): Promise<void> {
  try {
    const store = await (options.getStore ?? defaultStore)();
    if (!store) return;
    const key = statsKey(dayKey(options.now ?? new Date()));
    await Promise.all([store.hIncrBy(key, `${repId}|${event}`, 1), store.expire(key, STATS_RETENTION_DAYS * 86_400)]);
  } catch {
    console.error("[sales-stats] could not record event");
  }
}

export type SalesStats = {
  days: string[];
  /** Totals per rep id over the period. */
  byRep: Record<string, EventCounts>;
  /** Totals across all reps, per day (oldest first). */
  daily: { day: string; counts: EventCounts }[];
};

function isSalesEvent(value: string): value is SalesEvent {
  return (salesEvents as readonly string[]).includes(value);
}

/** Reads the last `dayCount` days. Returns null when Redis is not configured. */
export async function getSalesStats(
  dayCount: number,
  options: { getStore?: () => Promise<StatsStore | null>; now?: Date } = {},
): Promise<SalesStats | null> {
  const store = await (options.getStore ?? defaultStore)();
  if (!store) return null;
  const days = recentDays(dayCount, options.now);
  const hashes = await Promise.all(days.map((day) => store.hGetAll(statsKey(day))));

  const byRep: Record<string, EventCounts> = {};
  const daily = days.map((day, i) => {
    const counts = emptyCounts();
    for (const [field, raw] of Object.entries(hashes[i] ?? {})) {
      const sep = field.lastIndexOf("|");
      const repId = field.slice(0, sep);
      const event = field.slice(sep + 1);
      const value = Number(raw);
      if (sep <= 0 || !isSalesEvent(event) || !Number.isFinite(value)) continue;
      byRep[repId] ??= emptyCounts();
      byRep[repId][event] += value;
      counts[event] += value;
    }
    return { day, counts };
  });
  return { days, byRep, daily };
}

export function totalScans(counts: EventCounts): number {
  return counts.scan_qr + counts.scan_nfc + counts.scan_link;
}
