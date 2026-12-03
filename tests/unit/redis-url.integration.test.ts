import { describe, expect, it } from "vitest";
import { createClient } from "redis";
import { createConnectionCommands } from "@/lib/redis";
import { createRedisStore } from "@/lib/inquiries";

/** Runs only when REDIS_TEST_URL points at a disposable Redis database (it is flushed). */
const url = process.env.REDIS_TEST_URL;

describe.skipIf(!url)("inquiry store over a REDIS_URL connection (integration)", () => {
  it("stores, filters, updates and deletes inquiries, with rep attribution", async () => {
    const client = createClient({ url });
    await client.connect();
    try {
      await client.flushDb();
      const store = createRedisStore(createConnectionCommands(async () => client as never));
      const { id } = await store.create(
        {
          requestType: "quote", orgSize: "", name: "Ana", email: "ana@example.com", organization: "",
          interest: "ares", message: "Integration test message for Redis.", privacyAcknowledged: true, website: "",
        },
        { repId: "rep-1", repName: "Rep One", repVia: "QR code" },
      );
      const [listed] = await store.list();
      expect(listed).toMatchObject({ id, repName: "Rep One", repVia: "QR code" });
      expect(await store.setStatus(id, "closed")).toBe(true);
      expect(await store.counts()).toEqual({ new: 0, replied: 0, closed: 1 });
      expect(await store.remove(id)).toBe(true);
      expect(await store.list()).toEqual([]);
    } finally {
      await client.quit();
    }
  });
});
