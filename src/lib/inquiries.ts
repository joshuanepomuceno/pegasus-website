import "server-only";
import postgres from "postgres";
import type { ContactData } from "@/lib/validation";

/**
 * Inquiry storage in Postgres (e.g. Neon via the Vercel Marketplace).
 *
 * Configure with DATABASE_URL (Vercel's Neon integration also sets
 * POSTGRES_URL; either works). The table is created automatically on first
 * use; the same SQL is in db/schema.sql for reference.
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
};

export type InquiryStore = {
  create(data: ContactData): Promise<{ id: string }>;
  list(options?: { status?: InquiryStatus; limit?: number }): Promise<Inquiry[]>;
  get(id: string): Promise<Inquiry | null>;
  setStatus(id: string, status: InquiryStatus): Promise<boolean>;
  remove(id: string): Promise<boolean>;
  counts(): Promise<Record<InquiryStatus, number>>;
};

export function getDatabaseUrl(env: NodeJS.ProcessEnv = process.env): string | undefined {
  return env.DATABASE_URL || env.POSTGRES_URL || undefined;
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
  message text not null
);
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
    async create(data) {
      await ensure();
      const [row] = await sql<{ id: string }[]>`
        insert into inquiries (request_type, name, email, organization, org_size, interest, message)
        values (${data.requestType}, ${data.name}, ${data.email}, ${data.organization}, ${data.orgSize}, ${data.interest}, ${data.message})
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

let store: InquiryStore | undefined;

/** Shared store for this server instance, or null when no database is configured. */
export function getInquiryStore(): InquiryStore | null {
  const url = getDatabaseUrl();
  if (!url) return null;
  store ??= createPostgresStore(url);
  return store;
}
