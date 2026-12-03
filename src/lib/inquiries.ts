import "server-only";
import { randomUUID } from "node:crypto";
import postgres from "postgres";
import type { ContactData } from "@/lib/validation";
import { getRedisCommands, hasRedis, type RedisCommands } from "@/lib/redis";

/**
 * Inquiry storage. Two interchangeable backends:
 *
 * - Postgres (DATABASE_URL or POSTGRES_URL, e.g. Neon). The table is created
 *   automatically on first use; the same SQL is in db/schema.sql.
 * - Redis (REDIS_URL, or the Upstash REST variables; see src/lib/redis.ts),
 *   the same Redis that is used for rate limiting.
 *
 * Postgres wins when both are configured.
 *
 * Only what the visitor typed into the form is stored — no IP address,
 * user agent or tracking data.
 */

export const INQUIRY_STATUSES = ["new", "replied", "closed"] as const;
export type InquiryStatus = (typeof INQUIRY_STATUSES)[number];

export type Inquiry = {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  status: InquiryStatus;
  requestType: ContactData["requestType"];
  name: string;
  email: string;
  organization: string;
  orgSize: string;
  interest: string;
  message: string;
  /** Sales rep the customer came through (from a rep's tap/scan link), if any. */
  repId: string | null;
  repName: string | null;
  repVia: string | null;
};

export type RepTag = { repId: string; repName: string; repVia: string };

export type InquiryStore = {
  create(data: ContactData, rep?: RepTag | null): Promise<{ id: string }>;
  list(options?: { status?: InquiryStatus; limit?: number }): Promise<Inquiry[]>;
  get(id: string): Promise<Inquiry | null>;
  setStatus(id: string, status: InquiryStatus): Promise<boolean>;
  remove(id: string): Promise<boolean>;
  counts(): Promise<Record<InquiryStatus, number>>;
};

export function getDatabaseUrl(env: NodeJS.ProcessEnv = process.env): string | undefined {
  return env.DATABASE_URL || env.POSTGRES_URL || undefined;
}

/** Which storage backend is configured, if any. */
export function getStorageKind(env: NodeJS.ProcessEnv = process.env): "postgres" | "redis" | null {
  if (getDatabaseUrl(env)) return "postgres";
  if (hasRedis(env)) return "redis";
  return null;
}

export const SCHEMA_SQL = `
create table if not exists inquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  status text not null default 'new' check (status in ('new', 'replied', 'closed')),
  request_type text not null check (request_type in ('quote', 'inquiry')),
  name text not null,
  email text not null,
  organization text not null default '',
  org_size text not null default '',
  interest text not null,
  message text not null,
  rep_id text,
  rep_name text,
  rep_via text
);
alter table inquiries add column if not exists rep_id text;
alter table inquiries add column if not exists rep_name text;
alter table inquiries add column if not exists rep_via text;
create index if not exists inquiries_created_at_idx on inquiries (created_at desc);
`;

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type Row = {
  id: string;
  created_at: Date;
  updated_at: Date;
  status: InquiryStatus;
  request_type: Inquiry["requestType"];
  name: string;
  email: string;
  organization: string;
  org_size: string;
  interest: string;
  message: string;
  rep_id: string | null;
  rep_name: string | null;
  rep_via: string | null;
};

function toInquiry(row: Row): Inquiry {
  return {
    id: row.id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    status: row.status,
    requestType: row.request_type,
    name: row.name,
    email: row.email,
    organization: row.organization,
    orgSize: row.org_size,
    interest: row.interest,
    message: row.message,
    repId: row.rep_id,
    repName: row.rep_name,
    repVia: row.rep_via,
  };
}

export function createPostgresStore(url: string): InquiryStore {
  // prepare: false keeps this compatible with pooled (PgBouncer) connections.
  const sql = postgres(url, { max: 3, idle_timeout: 20, connect_timeout: 10, prepare: false, onnotice: () => {} });
  let ready: Promise<unknown> | undefined;
  const ensure = () => (ready ??= sql.unsafe(SCHEMA_SQL).catch((e) => {
    ready = undefined;
    throw e;
  }));

  return {
    async create(data, rep) {
      await ensure();
      const [row] = await sql<{ id: string }[]>`
        insert into inquiries (request_type, name, email, organization, org_size, interest, message, rep_id, rep_name, rep_via)
        values (${data.requestType}, ${data.name}, ${data.email}, ${data.organization}, ${data.orgSize}, ${data.interest},
                ${data.message}, ${rep?.repId ?? null}, ${rep?.repName ?? null}, ${rep?.repVia ?? null})
        returning id`;
      return { id: row.id };
    },
    async list({ status, limit = 200 } = {}) {
      await ensure();
      const rows = status
        ? await sql<Row[]>`select * from inquiries where status = ${status} order by created_at desc limit ${limit}`
        : await sql<Row[]>`select * from inquiries order by created_at desc limit ${limit}`;
      return rows.map(toInquiry);
    },
    async get(id) {
      if (!UUID_RE.test(id)) return null;
      await ensure();
      const [row] = await sql<Row[]>`select * from inquiries where id = ${id}`;
      return row ? toInquiry(row) : null;
    },
    async setStatus(id, status) {
      if (!UUID_RE.test(id) || !INQUIRY_STATUSES.includes(status)) return false;
      await ensure();
      const result = await sql`update inquiries set status = ${status}, updated_at = now() where id = ${id}`;
      return result.count > 0;
    },
    async remove(id) {
      if (!UUID_RE.test(id)) return false;
      await ensure();
      const result = await sql`delete from inquiries where id = ${id}`;
      return result.count > 0;
    },
    async counts() {
      await ensure();
      const rows = await sql<{ status: InquiryStatus; n: number }[]>`
        select status, count(*)::int as n from inquiries group by status`;
      const out: Record<InquiryStatus, number> = { new: 0, replied: 0, closed: 0 };
      for (const r of rows) out[r.status] = r.n;
      return out;
    },
  };
}

type StoredInquiry = Omit<Inquiry, "createdAt" | "updatedAt"> & { createdAt: string; updatedAt: string };

const R = {
  item: (id: string) => `inquiry:${id}`,
  all: "inquiries:all",
  status: (s: InquiryStatus) => `inquiries:status:${s}`,
};

function fromStored(raw: unknown): Inquiry | null {
  if (typeof raw !== "string") return null;
  try {
    const v = JSON.parse(raw) as Partial<StoredInquiry> & Omit<StoredInquiry, "repId" | "repName" | "repVia">;
    return { ...v, repId: v.repId ?? null, repName: v.repName ?? null, repVia: v.repVia ?? null, createdAt: new Date(v.createdAt), updatedAt: new Date(v.updatedAt) };
  } catch {
    return null;
  }
}

function toStored(q: Inquiry): string {
  return JSON.stringify({ ...q, createdAt: q.createdAt.toISOString(), updatedAt: q.updatedAt.toISOString() });
}

/**
 * Redis layout: each inquiry is a JSON string at `inquiry:<id>`, indexed by
 * sorted sets (score = received time) of all inquiries and of each status.
 * Keys have no expiry, so the Redis database must not evict keys.
 */
export function createRedisStore(redis: RedisCommands, now: () => Date = () => new Date()): InquiryStore {
  async function read(id: string): Promise<Inquiry | null> {
    if (!UUID_RE.test(id)) return null;
    const [raw] = await redis.pipeline([["GET", R.item(id)]]);
    return fromStored(raw);
  }

  return {
    async create(data, rep) {
      const t = now();
      const q: Inquiry = {
        id: randomUUID(),
        createdAt: t,
        updatedAt: t,
        status: "new",
        requestType: data.requestType,
        name: data.name,
        email: data.email,
        organization: data.organization,
        orgSize: data.orgSize,
        interest: data.interest,
        message: data.message,
        repId: rep?.repId ?? null,
        repName: rep?.repName ?? null,
        repVia: rep?.repVia ?? null,
      };
      const score = t.getTime();
      await redis.transaction([
        ["SET", R.item(q.id), toStored(q)],
        ["ZADD", R.all, score, q.id],
        ["ZADD", R.status("new"), score, q.id],
      ]);
      return { id: q.id };
    },
    async list({ status, limit = 200 } = {}) {
      const [ids] = await redis.pipeline([["ZREVRANGE", status ? R.status(status) : R.all, 0, limit - 1]]);
      if (!Array.isArray(ids) || ids.length === 0) return [];
      const [values] = await redis.pipeline([["MGET", ...ids.map((id) => R.item(String(id)))]]);
      return (Array.isArray(values) ? values : []).map(fromStored).filter((q): q is Inquiry => q !== null);
    },
    get: read,
    async setStatus(id, status) {
      if (!INQUIRY_STATUSES.includes(status)) return false;
      const q = await read(id);
      if (!q) return false;
      const updated: Inquiry = { ...q, status, updatedAt: now() };
      await redis.transaction([
        ["SET", R.item(id), toStored(updated)],
        ...INQUIRY_STATUSES.filter((s) => s !== status).map((s) => ["ZREM", R.status(s), id]),
        ["ZADD", R.status(status), q.createdAt.getTime(), id],
      ]);
      return true;
    },
    async remove(id) {
      if (!UUID_RE.test(id)) return false;
      const [deleted] = await redis.transaction([
        ["DEL", R.item(id)],
        ["ZREM", R.all, id],
        ...INQUIRY_STATUSES.map((s) => ["ZREM", R.status(s), id]),
      ]);
      return Number(deleted) > 0;
    },
    async counts() {
      const results = await redis.pipeline(
        INQUIRY_STATUSES.map((s) => ["ZCARD", R.status(s)]),
      );
      const out: Record<InquiryStatus, number> = { new: 0, replied: 0, closed: 0 };
      INQUIRY_STATUSES.forEach((s, i) => (out[s] = Number(results[i] ?? 0)));
      return out;
    },
  };
}

let store: InquiryStore | undefined;

/** Shared store for this server instance, or null when no storage is configured. */
export function getInquiryStore(): InquiryStore | null {
  if (store) return store;
  const url = getDatabaseUrl();
  if (url) return (store = createPostgresStore(url));
  const redis = getRedisCommands();
  if (redis) return (store = createRedisStore(redis));
  return null;
}
