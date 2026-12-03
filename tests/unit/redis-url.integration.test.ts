import { describe, expect, it } from "vitest";
import { createUrlClient } from "@/lib/redis";
import { createRedisStore } from "@/lib/inquiries";
import { createRedisRateLimiter } from "@/lib/rate-limit";

/** Runs only when REDIS_TEST_URL points at a disposable Redis server. */
const url = process.env.REDIS_TEST_URL;

describe.skipIf(!url)("REDIS_URL client (integration)", () => {
  it("stores inquiries and rate-limits over a direct connection", async () => {
    const client = createUrlClient(url!);
    await client.pipeline([["FLUSHDB"]]);
    const store = createRedisStore(client);
    const { id } = await store.create({
      requestType: "quote", orgSize: "", name: "Ana", email: "ana@example.com", organization: "",
      interest: "ares", message: "Integration test message for Redis.", privacyAcknowledged: true, website: "",
    });
    expect((await store.list()).map((q) => q.id)).toEqual([id]);
    expect(await store.setStatus(id, "closed")).toBe(true);
    expect(await store.counts()).toEqual({ new: 0, replied: 0, closed: 1 });
    expect(await store.remove(id)).toBe(true);
    const limit = createRedisRateLimiter(client);
    expect((await limit("x")).allowed).toBe(true);
  });
});
