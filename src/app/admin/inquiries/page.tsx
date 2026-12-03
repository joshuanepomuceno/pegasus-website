import { Suspense } from "react";
import Link from "next/link";
import { isAdminRequest } from "@/lib/admin-session";
import { SignInRequired } from "@/app/admin/sales/admin-shell";
import { getInquiryStore, INQUIRY_STATUSES, type InquiryStatus } from "@/lib/inquiries";
import { formatDate, interestLabel, statusLabels, statusStyles } from "@/components/admin/labels";

export const metadata = { title: "Inquiries" };

function parseStatus(value: string | string[] | undefined): InquiryStatus | undefined {
  return typeof value === "string" && INQUIRY_STATUSES.includes(value as InquiryStatus)
    ? (value as InquiryStatus)
    : undefined;
}

async function Inbox({ searchParams }: { searchParams: PageProps<"/admin/inquiries">["searchParams"] }) {
  if (!(await isAdminRequest())) return <SignInRequired />;
  const params = await searchParams;
  const status = parseStatus(params.status);
  const store = getInquiryStore();

  if (!store) {
    return (
      <p className="rounded-[var(--radius-card)] border border-border bg-surface p-6 leading-relaxed text-muted">
        No database is connected. In Vercel → Storage, connect Redis or a Postgres database to this project, then
        redeploy.
      </p>
    );
  }

  let inquiries;
  let counts;
  try {
    [inquiries, counts] = await Promise.all([store.list({ status }), store.counts()]);
  } catch (error) {
    console.error("[admin] database read failed:", error instanceof Error ? error.name : "unknown error");
    return (
      <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-800">
        The database could not be reached. Please try again shortly.
      </p>
    );
  }
  const total = counts.new + counts.replied + counts.closed;
  const filters: { label: string; href: string; count: number; active: boolean }[] = [
    { label: "All", href: "/admin/inquiries", count: total, active: !status },
    ...INQUIRY_STATUSES.map((s) => ({
      label: statusLabels[s],
      href: `/admin/inquiries?status=${s}`,
      count: counts[s],
      active: status === s,
    })),
  ];

  return (
    <>
      {params.deleted ? (
        <p role="status" className="mb-6 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          The inquiry was deleted.
        </p>
      ) : null}
      <nav aria-label="Filter by status" className="flex flex-wrap gap-2">
        {filters.map((f) => (
          <Link
            key={f.label}
            href={f.href}
            aria-current={f.active ? "page" : undefined}
            className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
              f.active ? "border-charcoal bg-charcoal text-white" : "border-border bg-white text-ink hover:border-teal-700"
            }`}
          >
            {f.label} <span className={f.active ? "text-white/80" : "text-muted"}>({f.count})</span>
          </Link>
        ))}
      </nav>

      {inquiries.length === 0 ? (
        <p className="mt-8 rounded-[var(--radius-card)] border border-border bg-surface p-8 text-center text-muted">
          No inquiries {status ? `marked “${statusLabels[status]}”` : "yet"}.
        </p>
      ) : (
        <ul className="mt-8 grid gap-3">
          {inquiries.map((q) => (
            <li key={q.id}>
              <Link
                href={`/admin/inquiries/${q.id}`}
                className="block rounded-[var(--radius-card)] border border-border bg-white p-5 transition-colors hover:border-teal-700 focus-visible:border-teal-700"
              >
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <span className={`rounded-full border px-2.5 py-0.5 font-medium ${statusStyles[q.status]}`}>
                    {statusLabels[q.status]}
                  </span>
                  <span className="rounded-full border border-border px-2.5 py-0.5 font-medium text-ink">
                    {q.requestType === "quote" ? "Quote request" : "Question"}
                  </span>
                  <span className="text-muted">{interestLabel(q.interest)}</span>
                  {q.repName ? <span className="text-muted">· via {q.repName}</span> : null}
                  <span className="ml-auto text-muted">{formatDate(q.createdAt)}</span>
                </div>
                <p className="mt-3 font-semibold text-ink">
                  {q.name}
                  {q.organization ? <span className="font-normal text-muted"> · {q.organization}</span> : null}
                </p>
                <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted">{q.message}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export default function InquiriesPage({ searchParams }: PageProps<"/admin/inquiries">) {
  return (
    <div className="container-page py-12 md:py-16">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-ink">Inquiries</h1>
          <p className="mt-2 text-muted">Quote requests and questions sent through the website, newest first.</p>
        </div>
        <Link href="/admin/sales" className="text-sm font-semibold text-teal-700 hover:underline">
          Sales admin →
        </Link>
      </div>
      <Suspense fallback={<p className="text-muted">Loading inquiries…</p>}>
        <Inbox searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
