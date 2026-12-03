import { afterAll, describe, expect, it, vi } from "vitest";
import { createClient } from "redis";
import { dayKey, getSalesStats, recentDays, recordSalesEvent, scanEvent, statsKey, type StatsStore } from "@/lib/sales-stats";
import { createRedisRateLimiter, type RedisCounterStore } from "@/lib/rate-limit";
import { isAdminAuthorized, getAdminPassword } from "@/lib/admin-auth";

/** In-memory stand-in for the Redis commands used. */
function fakeStore() {
  const hashes = new Map<string, Map<string, number>>();
  const store: StatsStore = {
    async hIncrBy(key, field, by) {
      const h = hashes.get(key) ?? new Map();
      h.set(field, (h.get(field) ?? 0) + by);
      hashes.set(key, h);
      return h.get(field);
    },
    expire: vi.fn(async () => 1),
    async hGetAll(key) {
      return Object.fromEntries([...(hashes.get(key) ?? new Map())].map(([k, v]) => [k, String(v)]));
    },
  };
  return { store, hashes };
}

describe("dates", () => {
  it("uses Philippine time for the day", () => {
    // 2026-12-01 17:30 UTC is 01:30 on Dec 2 in Manila.
    expect(dayKey(new Date("2026-12-01T17:30:00Z"))).toBe("2026-12-02");
    expect(statsKey("2026-12-02")).toBe("sales:stats:2026-12-02");
  });
  it("lists the last N days, oldest first", () => {
    expect(recentDays(3, new Date("2026-12-02T04:00:00Z"))).toEqual(["2026-11-30", "2026-12-01", "2026-12-02"]);
  });
});

describe("recording and reading statistics", () => {
  const now = new Date("2026-12-02T04:00:00Z");

  it("counts events per rep and per day", async () => {
    const { store } = fakeStore();
    const getStore = async () => store;
    await recordSalesEvent("juan", scanEvent("qr"), { getStore, now });
    await recordSalesEvent("juan", scanEvent("qr"), { getStore, now });
    await recordSalesEvent("juan", "inquiry", { getStore, now });
    await recordSalesEvent("ana", scanEvent("nfc"), { getStore, now: new Date("2026-12-01T04:00:00Z") });
    expect(store.expire).toHaveBeenCalledWith("sales:stats:2026-12-02", 400 * 86_400);

    const stats = await getSalesStats(7, { getStore, now });
    expect(stats?.byRep.juan).toMatchObject({ scan_qr: 2, inquiry: 1, view: 0 });
    expect(stats?.byRep.ana).toMatchObject({ scan_nfc: 1 });
    expect(stats?.daily.at(-1)).toEqual({ day: "2026-12-02", counts: expect.objectContaining({ scan_qr: 2, inquiry: 1 }) });
    expect(stats?.daily).toHaveLength(7);
  });

  it("ignores days outside the period and unknown fields", async () => {
    const { store, hashes } = fakeStore();
    hashes.set("sales:stats:2026-12-02", new Map([["juan|bogus", 5], ["nobar", 2], ["juan|view", 3]]));
    hashes.set("sales:stats:2026-10-01", new Map([["juan|view", 99]]));
    const stats = await getSalesStats(7, { getStore: async () => store, now });
    expect(stats?.byRep).toEqual({ juan: expect.objectContaining({ view: 3 }) });
  });

  it("returns null without Redis and never throws while recording", async () => {
    expect(await getSalesStats(7, { getStore: async () => null })).toBeNull();
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    await expect(recordSalesEvent("juan", "view", { getStore: async () => { throw new Error("down"); } })).resolves.toBeUndefined();
    spy.mockRestore();
  });
});

describe("Redis rate limiter", () => {
  it("allows up to the limit, then reports when to retry", async () => {
    let count = 0;
    const store: RedisCounterStore = {
      multi: () => ({ incr: () => {}, expire: () => {}, ttl: () => {}, exec: async () => [++count, 1, 120] }),
    };
    const limit = createRedisRateLimiter(async () => store, 2, 600);
    expect((await limit("a")).allowed).toBe(true);
    expect((await limit("a")).allowed).toBe(true);
    expect(await limit("a")).toEqual({ allowed: false, remaining: 0, retryAfterSeconds: 120 });
  });
  it("throws when the store is unavailable (the form then returns 503)", async () => {
    await expect(createRedisRateLimiter(async () => null)("a")).rejects.toThrow();
  });
});

describe("admin password", () => {
  const basic = (user: string, pass: string) => `Basic ${Buffer.from(`${user}:${pass}`).toString("base64")}`;
  const password = "correct-horse-battery";

  it("requires a configured password of at least 12 characters", () => {
    expect(getAdminPassword({} as NodeJS.ProcessEnv)).toBeNull();
    expect(getAdminPassword({ SALES_ADMIN_PASSWORD: "short" } as unknown as NodeJS.ProcessEnv)).toBeNull();
    expect(getAdminPassword({ SALES_ADMIN_PASSWORD: password } as unknown as NodeJS.ProcessEnv)).toBe(password);
    expect(getAdminPassword({ ADMIN_PASSWORD: password } as unknown as NodeJS.ProcessEnv)).toBe(password);
    expect(getAdminPassword({ ADMIN_PASSWORD: "short" } as unknown as NodeJS.ProcessEnv)).toBeNull();
  });
  it("accepts the right password with any username", () => {
    expect(isAdminAuthorized(basic("admin", password), password)).toBe(true);
    expect(isAdminAuthorized(basic("", password), password)).toBe(true);
  });
  it("rejects wrong, missing or malformed credentials", () => {
    expect(isAdminAuthorized(basic("admin", "nope"), password)).toBe(false);
    expect(isAdminAuthorized(null, password)).toBe(false);
    expect(isAdminAuthorized("Bearer x", password)).toBe(false);
    expect(isAdminAuthorized("Basic !!!", password)).toBe(false);
    expect(isAdminAuthorized(basic("admin", password), null)).toBe(false);
  });
});

// Runs against a real Redis when REDIS_TEST_URL is set (e.g. redis://localhost:6379/15).
const testUrl = process.env.REDIS_TEST_URL;
describe.skipIf(!testUrl)("with a real Redis server", () => {
  const client = createClient({ url: testUrl });
  const ready = client.connect().then(async () => {
    await client.flushDb();
    return client;
  });
  afterAll(async () => {
    await client.flushDb();
    await client.quit();
  });

  it("records and reads statistics", async () => {
    const getStore = () => ready as unknown as Promise<StatsStore>;
    const now = new Date();
    await recordSalesEvent("juan", "scan_qr", { getStore, now });
    await recordSalesEvent("juan", "view", { getStore, now });
    const stats = await getSalesStats(1, { getStore, now });
    expect(stats?.byRep.juan).toMatchObject({ scan_qr: 1, view: 1 });
    expect(await client.ttl(statsKey(dayKey(now)))).toBeGreaterThan(399 * 86_400);
  });

  it("rate limits with a shared counter", async () => {
    const limit = createRedisRateLimiter(() => ready as unknown as Promise<RedisCounterStore>, 2, 60);
    await limit("ip");
    await limit("ip");
    const third = await limit("ip");
    expect(third.allowed).toBe(false);
    expect(third.retryAfterSeconds).toBeGreaterThan(0);
  });
});
