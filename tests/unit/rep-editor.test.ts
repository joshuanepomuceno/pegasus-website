import { afterAll, describe, expect, it } from "vitest";
import { createClient } from "redis";
import { makeRepId, parseRepForm } from "@/lib/rep-form";
import {
  decodePhoto,
  deleteRepFrom,
  getChangeLogFrom,
  getPhotoFrom,
  getRepFrom,
  loadRepsFrom,
  logChange,
  savePhotoTo,
  saveRepTo,
} from "@/lib/sales-repo";
import type { SalesRep } from "@/lib/sales";
import type { RedisClient } from "@/lib/redis";

function form(values: Record<string, string>) {
  const fd = new FormData();
  for (const [k, v] of Object.entries(values)) fd.set(k, v);
  return fd;
}

const valid = {
  firstName: "María",
  lastName: "Dela Cruz",
  title: "Account Executive",
  workEmail: "maria@example.com",
  workPhone: "+63 917 123 4567",
  mobilePhone: "",
  viber: "",
  note: "Ask me about Ares.",
  ctaHeadline: "Plan with Ares",
  ctaBody: "",
  ctaButton: "Book a demo",
  ctaInterest: "ares",
  notifyEmail: "maria@example.com",
  active: "on",
};

describe("makeRepId", () => {
  it("slugifies names and avoids clashes", () => {
    expect(makeRepId("María", "Dela Cruz", [])).toBe("maria-dela-cruz");
    expect(makeRepId("María", "Dela Cruz", ["maria-dela-cruz", "maria-dela-cruz-2"])).toBe("maria-dela-cruz-3");
    expect(makeRepId("", "", [])).toBe("rep");
  });
});

describe("parseRepForm", () => {
  it("builds a new rep", () => {
    const result = parseRepForm(form(valid), null, []);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.rep).toMatchObject({
      id: "maria-dela-cruz",
      linkVersion: 1,
      active: true,
      cta: { headline: "Plan with Ares", button: "Book a demo", interest: "ares" },
      notifyEmail: "maria@example.com",
    });
    expect("mobilePhone" in result.rep).toBe(false);
    expect("body" in result.rep.cta).toBe(false);
  });

  it("keeps id, link version and photo when editing", () => {
    const existing = { ...(parseRepForm(form(valid), null, []) as { rep: SalesRep }).rep, id: "keep-me", linkVersion: 4, photoVersion: 2 };
    const result = parseRepForm(form({ ...valid, firstName: "Mia", active: "" }), existing, ["keep-me"]);
    expect(result).toMatchObject({ ok: true, rep: { id: "keep-me", linkVersion: 4, photoVersion: 2, firstName: "Mia", active: false } });
  });

  it("empty notify email means main inbox only", () => {
    expect(parseRepForm(form({ ...valid, notifyEmail: "" }), null, [])).toMatchObject({ ok: true, rep: { notifyEmail: null } });
  });

  it("reports friendly errors per field", () => {
    const result = parseRepForm(form({ ...valid, firstName: "", workEmail: "nope", workPhone: "0917", ctaInterest: "" }), null, []);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.errors.firstName).toMatch(/first name/);
    expect(result.errors.workEmail).toMatch(/valid work email/);
    expect(result.errors.workPhone).toMatch(/international format/);
    expect(result.errors.ctaInterest).toMatch(/product/);
  });
});

describe("decodePhoto", () => {
  const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3]);
  const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1]);
  it("accepts real JPEG and PNG data", () => {
    expect(decodePhoto(`data:image/jpeg;base64,${jpeg.toString("base64")}`)?.type).toBe("image/jpeg");
    expect(decodePhoto(`data:image/png;base64,${png.toString("base64")}`)?.type).toBe("image/png");
  });
  it("rejects mismatched, other or oversized data", () => {
    expect(decodePhoto(`data:image/png;base64,${jpeg.toString("base64")}`)).toBeNull();
    expect(decodePhoto(`data:image/svg+xml;base64,${Buffer.from("<svg/>").toString("base64")}`)).toBeNull();
    expect(decodePhoto(`data:image/jpeg;base64,${Buffer.concat([jpeg, Buffer.alloc(301 * 1024)]).toString("base64")}`)).toBeNull();
    expect(decodePhoto("not a data url")).toBeNull();
  });
});

const testUrl = process.env.REDIS_TEST_URL;
describe.skipIf(!testUrl)("rep storage with a real Redis server", () => {
  const client = createClient({ url: testUrl?.replace(/\/\d+$/, "/13") }) as unknown as RedisClient;
  const ready = client.connect().then(async () => {
    await client.flushDb();
    return client;
  });
  afterAll(async () => {
    await client.flushDb();
    await client.quit();
  });
  const seedRep = (parseRepForm(form(valid), null, []) as { rep: SalesRep }).rep;

  it("seeds from the file once, then never again", async () => {
    const c = await ready;
    expect((await loadRepsFrom(c, [seedRep])).map((r) => r.id)).toEqual(["maria-dela-cruz"]);
    await deleteRepFrom(c, "maria-dela-cruz");
    expect(await loadRepsFrom(c, [seedRep])).toEqual([]);
  });

  it("saves, reads, logs and deletes reps and photos", async () => {
    const c = await ready;
    const rep = { ...seedRep, id: "ana-reyes", firstName: "Ana", lastName: "Reyes" };
    await saveRepTo(c, rep);
    await logChange(c, "added", rep);
    expect(await getRepFrom(c, "ana-reyes")).toMatchObject({ firstName: "Ana" });
    await savePhotoTo(c, "ana-reyes", { type: "image/jpeg", bytes: Buffer.from([0xff, 0xd8, 0xff, 9]) });
    expect((await getPhotoFrom(c, "ana-reyes"))?.bytes.length).toBe(4);
    expect((await getChangeLogFrom(c))[0]).toMatchObject({ action: "added", name: "Ana Reyes" });
    await deleteRepFrom(c, "ana-reyes");
    expect(await getRepFrom(c, "ana-reyes")).toBeNull();
    expect(await getPhotoFrom(c, "ana-reyes")).toBeNull();
  });

  it("refuses to store an invalid rep", async () => {
    await expect(saveRepTo(await ready, { ...seedRep, workEmail: "bad" })).rejects.toThrow();
  });
});
