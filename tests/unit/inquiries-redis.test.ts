import { afterEach, describe, expect, it, vi } from "vitest";
import { createRedisStore, getStorageKind } from "@/lib/inquiries";
import { createRestClient } from "@/lib/redis";
import { createFakeUpstash } from "./support/fake-upstash";
import type { ContactData } from "@/lib/validation";

const config = { url: "https://redis.example", token: "t" };
const data = (name: string): ContactData => ({
  requestType: "quote",
  orgSize: "11-50",
  name,
  email: `${name.toLowerCase()}@example.com`,
  organization: "",
  interest: "hermes",
  message: "We need accounting and CRM for our team.",
  privacyAcknowledged: true,
  website: "",
});

afterEach(() => vi.unstubAllGlobals());

function setup() {
  const fake = createFakeUpstash();
  vi.stubGlobal("fetch", fake.fetch);
  let t = Date.parse("2026-12-01T00:00:00Z");
  const store = createRedisStore(createRestClient(config), () => new Date((t += 1000)));
  return { fake, store };
}

describe("getStorageKind", () => {
  it("prefers Postgres, falls back to Redis (REDIS_URL, Upstash or Vercel KV names)", () => {
    expect(getStorageKind({} as NodeJS.ProcessEnv)).toBeNull();
    expect(getStorageKind({ KV_REST_API_URL: "u", KV_REST_API_TOKEN: "t" } as unknown as NodeJS.ProcessEnv)).toBe("redis");
    expect(getStorageKind({ REDIS_URL: "rediss://default:pw@example.upstash.io:6379" } as unknown as NodeJS.ProcessEnv)).toBe("redis");
    expect(getStorageKind({ REDIS_URL: "not-a-url" } as unknown as NodeJS.ProcessEnv)).toBeNull();
    expect(getStorageKind({ UPSTASH_REDIS_REST_URL: "u", UPSTASH_REDIS_REST_TOKEN: "t" } as unknown as NodeJS.ProcessEnv)).toBe("redis");
    expect(
      getStorageKind({ DATABASE_URL: "postgres://x", KV_REST_API_URL: "u", KV_REST_API_TOKEN: "t" } as unknown as NodeJS.ProcessEnv),
    ).toBe("postgres");
  });
});

describe("Redis inquiry store", () => {
  it("creates, lists newest first, filters, updates status and deletes", async () => {
    const { store } = setup();
    const { id: first } = await store.create(data("Ana"));
    const { id: second } = await store.create(data("Ben"));

    expect((await store.list()).map((q) => q.name)).toEqual(["Ben", "Ana"]);
    expect(await store.counts()).toEqual({ new: 2, replied: 0, closed: 0 });

    const ana = await store.get(first);
    expect(ana).toMatchObject({ name: "Ana", status: "new", requestType: "quote", orgSize: "11-50" });
    expect(ana?.createdAt).toBeInstanceOf(Date);

    expect(await store.setStatus(first, "replied")).toBe(true);
    expect(await store.counts()).toEqual({ new: 1, replied: 1, closed: 0 });
    expect((await store.list({ status: "replied" })).map((q) => q.name)).toEqual(["Ana"]);
    expect((await store.list({ status: "new" })).map((q) => q.name)).toEqual(["Ben"]);

    expect(await store.remove(second)).toBe(true);
    expect(await store.get(second)).toBeNull();
    expect((await store.list()).map((q) => q.name)).toEqual(["Ana"]);
    expect(await store.counts()).toEqual({ new: 0, replied: 1, closed: 0 });
  });

  it("ignores malformed or unknown ids", async () => {
    const { store } = setup();
    expect(await store.get("../etc")).toBeNull();
    expect(await store.setStatus("00000000-0000-4000-8000-000000000000", "closed")).toBe(false);
    expect(await store.remove("nope")).toBe(false);
  });
});
