import { Suspense, type ReactNode } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { AlertCircle, Database, Plus } from "lucide-react";
import { getRedis, isRedisConfigured } from "@/lib/redis";
import { getSalesSecret, repFullName, repLinks, type SalesRep } from "@/lib/sales";
import { getChangeLogFrom, listReps, type ChangeLogEntry } from "@/lib/sales-repo";
import { SignInRequired, SuccessNotice, isAdminRequest } from "./admin-shell";
import { emptyCounts, getSalesStats, totalScans, type EventCounts, type SalesStats } from "@/lib/sales-stats";
import { getSiteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Sales reps",
  robots: { index: false, follow: false },
};

const periods = [7, 30, 90] as const;

function parseDays(value: string | string[] | undefined): number {
  const n = Number(Array.isArray(value) ? value[0] : value);
  return (periods as readonly number[]).includes(n) ? n : 30;
}

function percent(part: number, whole: number): string {
  return whole > 0 ? `${Math.round((part / whole) * 100)}%` : "—";
}

function Notice({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <div className="flex gap-3 rounded-[var(--radius-card)] border border-border bg-surface p-5">
      <span className="mt-0.5 shrink-0 text-teal-700">{icon}</span>
      <div>
        <p className="font-semibold text-ink">{title}</p>
        <div className="mt-1 text-sm leading-relaxed text-muted">{children}</div>
      </div>
    </div>
  );
}

const th = "px-3 py-2.5 text-left text-xs font-semibold tracking-wide text-muted uppercase whitespace-nowrap";
const td = "px-3 py-3 whitespace-nowrap tabular-nums";

function StatsTable({
  stats,
  reps,
  editable,
  siteUrl,
  secret,
}: {
  stats: SalesStats | null;
  reps: SalesRep[];
  editable: boolean;
  siteUrl: string;
  secret: string | null;
}) {
  const known = new Set(reps.map((r) => r.id));
  const rows = [
    ...reps.map((rep) => ({ id: rep.id, name: repFullName(rep), rep, removed: false })),
    // Reps that have statistics but have since been deleted.
    ...Object.keys(stats?.byRep ?? {})
      .filter((id) => !known.has(id))
      .map((id) => ({ id, name: id, rep: null, removed: true })),
  ];
  const totals = emptyCounts();
  for (const counts of Object.values(stats?.byRep ?? {})) {
    for (const key of Object.keys(totals) as (keyof EventCounts)[]) totals[key] += counts[key];
  }

  return (
    <div
      role="region"
      aria-label="Statistics per sales rep"
      tabIndex={0}
      className="relative overflow-x-auto rounded-[var(--radius-card)] border border-border"
    >
      <table className="w-full text-sm">
        <thead className="bg-surface">
          <tr>
            <th scope="col" className={th}>Rep</th>
            <th scope="col" className={th}>Links</th>
            <th scope="col" className={`${th} text-right`}>Scans</th>
            <th scope="col" className={`${th} text-right`}>QR · NFC · Link</th>
            <th scope="col" className={`${th} text-right`}>Page views</th>
            <th scope="col" className={`${th} text-right`}>Contacts saved</th>
            <th scope="col" className={`${th} text-right`}>Inquiries</th>
            <th scope="col" className={`${th} text-right`}>Scan → inquiry</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map(({ id, name, rep, removed }) => {
            const c = stats?.byRep[id] ?? emptyCounts();
            const scans = totalScans(c);
            const links = rep && rep.active && secret ? repLinks(rep, secret, siteUrl) : null;
            return (
              <tr key={id}>
                <th scope="row" className={`${td} text-left font-semibold text-ink`}>
                  {name}
                  {removed ? <span className="ml-2 font-normal text-muted">(removed)</span> : null}
                  {rep && !rep.active ? <span className="ml-2 font-normal text-muted">(inactive)</span> : null}
                </th>
                <td className={td}>
                  <span className="flex gap-4">
                    {links ? (
                      <a href={links.card} className="font-medium text-teal-700 underline underline-offset-4">
                        My card<span className="sr-only"> for {name}</span>
                      </a>
                    ) : null}
                    {rep && editable ? (
                      <Link href={`/admin/sales/reps/${rep.id}`} className="font-medium text-teal-700 underline underline-offset-4">
                        Edit<span className="sr-only"> {name}</span>
                      </Link>
                    ) : null}
                    {!links && !(rep && editable) ? <span className="text-muted">—</span> : null}
                  </span>
                </td>
                <td className={`${td} text-right font-semibold`}>{scans}</td>
                <td className={`${td} text-right text-muted`}>
                  {c.scan_qr} · {c.scan_nfc} · {c.scan_link}
                </td>
                <td className={`${td} text-right`}>{c.view}</td>
                <td className={`${td} text-right`}>{c.vcard}</td>
                <td className={`${td} text-right font-semibold`}>{c.inquiry}</td>
                <td className={`${td} text-right`}>{percent(c.inquiry, scans)}</td>
              </tr>
            );
          })}
        </tbody>
        <tfoot className="border-t-2 border-border bg-surface">
          <tr>
            <th scope="row" className={`${td} text-left font-semibold text-ink`}>All reps</th>
            <td className={td} />
            <td className={`${td} text-right font-semibold`}>{totalScans(totals)}</td>
            <td className={`${td} text-right text-muted`}>
              {totals.scan_qr} · {totals.scan_nfc} · {totals.scan_link}
            </td>
            <td className={`${td} text-right`}>{totals.view}</td>
            <td className={`${td} text-right`}>{totals.vcard}</td>
            <td className={`${td} text-right font-semibold`}>{totals.inquiry}</td>
            <td className={`${td} text-right`}>{percent(totals.inquiry, totalScans(totals))}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

function DailyTable({ stats }: { stats: SalesStats }) {
  const active = [...stats.daily].reverse().filter(({ counts }) => Object.values(counts).some((v) => v > 0));
  if (active.length === 0) return <p className="text-sm text-muted">No activity in this period yet.</p>;
  return (
    <div role="region" aria-label="Daily activity" tabIndex={0} className="relative overflow-x-auto rounded-[var(--radius-card)] border border-border">
      <table className="w-full text-sm">
        <thead className="bg-surface">
          <tr>
            <th scope="col" className={th}>Day</th>
            <th scope="col" className={`${th} text-right`}>Scans</th>
            <th scope="col" className={`${th} text-right`}>Page views</th>
            <th scope="col" className={`${th} text-right`}>Contacts saved</th>
            <th scope="col" className={`${th} text-right`}>Inquiries</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {active.map(({ day, counts }) => (
            <tr key={day}>
              <th scope="row" className={`${td} text-left font-medium text-ink`}>{day}</th>
              <td className={`${td} text-right`}>{totalScans(counts)}</td>
              <td className={`${td} text-right`}>{counts.view}</td>
              <td className={`${td} text-right`}>{counts.vcard}</td>
              <td className={`${td} text-right`}>{counts.inquiry}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const noticeText: Record<string, (name: string) => string> = {
  added: (name) => `${name} was added. Their QR code is ready on their My card page.`,
  updated: (name) => `${name}’s details were saved. The changes are live now.`,
  deleted: (name) => `${name} was deleted. Their links no longer work.`,
  missing: () => "That rep no longer exists.",
  signin: () => "Your sign-in has expired. Reload the page and sign in again.",
};

function ChangeLog({ entries }: { entries: ChangeLogEntry[] }) {
  if (entries.length === 0) return null;
  const fmt = new Intl.DateTimeFormat("en-PH", { timeZone: "Asia/Manila", dateStyle: "medium", timeStyle: "short" });
  return (
    <>
      <h2 className="mt-6 text-lg font-semibold text-ink">Recent changes</h2>
      <ul className="divide-y divide-border rounded-[var(--radius-card)] border border-border text-sm">
        {entries.map((entry, i) => (
          <li key={`${entry.at}-${i}`} className="flex flex-wrap justify-between gap-x-4 gap-y-1 px-4 py-3">
            <span className="text-ink">
              <span className="font-semibold">{entry.name}</span> — {entry.action}
            </span>
            <time dateTime={entry.at} className="text-muted">
              {fmt.format(new Date(entry.at))}
            </time>
          </li>
        ))}
      </ul>
    </>
  );
}

async function SalesStatsContent({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  // Defence in depth: src/proxy.ts already asks for the password.
  if (!(await isAdminRequest())) return <SignInRequired />;

  const query = await searchParams;
  const days = parseDays(query.days);
  const { reps, source, error: repsError } = await listReps();
  const editable = source === "redis";
  let log: ChangeLogEntry[] = [];
  if (editable) {
    try {
      const client = await getRedis();
      log = client ? await getChangeLogFrom(client, 15) : [];
    } catch {
      log = [];
    }
  }
  const notice = typeof query.notice === "string" ? noticeText[query.notice] : undefined;
  const noticeRep = typeof query.rep === "string" ? query.rep : "";
  const noticeName = reps.find((r) => r.id === noticeRep) ? repFullName(reps.find((r) => r.id === noticeRep)!) : noticeRep;
  const secret = getSalesSecret();
  let stats: SalesStats | null = null;
  let storeError = false;
  if (isRedisConfigured()) {
    try {
      stats = await getSalesStats(days);
    } catch {
      console.error("[admin/sales] could not read statistics");
      storeError = true;
    }
  }

  return (
    <section aria-labelledby="stats-title" className="container-page py-10 md:py-14">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold tracking-wide text-teal-700 uppercase">Sales admin</p>
          <h1 id="stats-title" className="mt-1 text-h2 font-semibold text-ink">
            Sales reps
          </h1>
          <p className="mt-2 text-muted">Last {days} days, Philippine time. Counts only — no customer details are stored.</p>
        </div>
        <nav aria-label="Period" className="flex gap-2">
          {periods.map((p) => (
            <Link
              key={p}
              href={`/admin/sales?days=${p}`}
              aria-current={p === days ? "page" : undefined}
              className={`inline-flex min-h-10 items-center rounded-lg border px-3.5 text-sm font-semibold whitespace-nowrap ${
                p === days ? "border-teal-700 bg-teal-700 text-white" : "border-border bg-white text-ink hover:bg-surface"
              }`}
            >
              {p} days
            </Link>
          ))}
        </nav>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-4">
        {notice ? <SuccessNotice>{notice(noticeName || "The rep")}</SuccessNotice> : null}
        {repsError ? (
          <Notice icon={<AlertCircle aria-hidden="true" className="size-5" />} title="Couldn’t load reps from Redis.">
            Showing the reps from <code>sales-reps.ts</code> instead. Editing is unavailable until Redis is reachable.
          </Notice>
        ) : null}
        {!isRedisConfigured() ? (
          <Notice icon={<Database aria-hidden="true" className="size-5" />} title="Statistics are not connected.">
            Connect a Redis store to this project in Vercel (Storage), so that <code>REDIS_URL</code> is set, then redeploy.
          </Notice>
        ) : null}
        {storeError ? (
          <Notice icon={<AlertCircle aria-hidden="true" className="size-5" />} title="Statistics are temporarily unavailable.">
            The site could not reach Redis. Check the store in Vercel → Storage and try again.
          </Notice>
        ) : null}
        {!secret ? (
          <Notice icon={<AlertCircle aria-hidden="true" className="size-5" />} title="Rep links are switched off.">
            Set <code>SALES_LINK_SECRET</code> (at least 32 characters) in Vercel and redeploy. Until then, QR codes and
            NFC links show an “expired link” page.
          </Notice>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-ink">Reps and statistics</h2>
          {editable ? (
            <Link
              href="/admin/sales/reps/new"
              className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-teal-700 px-4 font-semibold text-white hover:bg-teal-800"
            >
              <Plus aria-hidden="true" className="size-4" />
              Add rep
            </Link>
          ) : null}
        </div>
        <StatsTable stats={stats} reps={reps} editable={editable} siteUrl={getSiteUrl()} secret={secret} />
        <p className="text-sm text-muted">
          Scans are counted when a QR code, NFC tap or shared link is opened; page views include reloads within the
          24-hour session. Open a rep’s <strong>My card</strong> link on their phone to show their QR code — keep it
          private.
        </p>

        {stats ? (
          <>
            <h2 className="mt-6 text-lg font-semibold text-ink">Daily activity</h2>
            <DailyTable stats={stats} />
          </>
        ) : null}
        <ChangeLog entries={log} />
      </div>
    </section>
  );
}

export default function SalesStatsPage({ searchParams }: PageProps<"/admin/sales">) {
  return (
    <Suspense fallback={<div aria-busy="true" className="container-page min-h-[50vh] py-14" />}>
      <SalesStatsContent searchParams={searchParams} />
    </Suspense>
  );
}
