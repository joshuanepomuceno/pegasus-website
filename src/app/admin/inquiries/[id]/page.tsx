import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Mail } from "lucide-react";
import { isAdminRequest } from "@/lib/admin-session";
import { SignInRequired } from "@/app/admin/sales/admin-shell";
import { getInquiryStore, INQUIRY_STATUSES } from "@/lib/inquiries";
import { formatDate, interestLabel, orgSizeLabel, statusLabels, statusStyles } from "@/components/admin/labels";
import { deleteInquiry, updateStatus } from "../actions";
import { ConfirmDeleteButton } from "@/components/admin/confirm-delete-button";

export const metadata = { title: "Inquiry" };

async function InquiryDetail({ params }: { params: PageProps<"/admin/inquiries/[id]">["params"] }) {
  if (!(await isAdminRequest())) return <SignInRequired />;
  const { id } = await params;
  const store = getInquiryStore();
  if (!store) notFound();
  const q = await store.get(id);
  if (!q) notFound();

  const kind = q.requestType === "quote" ? "Quote request" : "Question";
  const replySubject = encodeURIComponent(`Re: your ${kind.toLowerCase()} — ${interestLabel(q.interest)}`);
  const rows: [string, string][] = [
    ["Request", kind],
    ["About", interestLabel(q.interest)],
    ["Email", q.email],
    ["Organization", q.organization || "—"],
    ["Organization size", orgSizeLabel(q.orgSize) ?? "—"],
    ["Sales rep", q.repName ? `${q.repName}${q.repVia ? ` (via ${q.repVia})` : ""}` : "—"],
    ["Received", formatDate(q.createdAt)],
  ];

  return (
    <article>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-semibold tracking-tight text-ink">{q.name}</h1>
        <span className={`rounded-full border px-2.5 py-0.5 text-sm font-medium ${statusStyles[q.status]}`}>
          {statusLabels[q.status]}
        </span>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">Message</h2>
          <p className="mt-3 whitespace-pre-wrap break-words rounded-[var(--radius-card)] border border-border bg-white p-6 leading-relaxed text-ink">
            {q.message}
          </p>
          <a
            href={`mailto:${q.email}?subject=${replySubject}`}
            className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-lg bg-teal-700 px-5 py-2.5 font-semibold text-white hover:bg-teal-800"
          >
            <Mail aria-hidden="true" className="size-4" />
            Reply by email
          </a>
        </div>

        <aside className="grid content-start gap-6 lg:col-span-4">
          <dl className="grid gap-3 rounded-[var(--radius-card)] border border-border bg-surface p-5 text-sm">
            {rows.map(([label, value]) => (
              <div key={label}>
                <dt className="text-muted">{label}</dt>
                <dd className="mt-0.5 break-words font-medium text-ink">{value}</dd>
              </div>
            ))}
          </dl>

          <form key={q.status} action={updateStatus} className="rounded-[var(--radius-card)] border border-border bg-white p-5">
            <input type="hidden" name="id" value={q.id} />
            <label htmlFor="status" className="text-sm font-semibold text-ink">
              Status
            </label>
            <div className="mt-2 flex gap-2">
              <select
                id="status"
                name="status"
                defaultValue={q.status}
                className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-ink focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/30"
              >
                {INQUIRY_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {statusLabels[s]}
                  </option>
                ))}
              </select>
              <button type="submit" className="rounded-lg border border-charcoal px-4 py-2 text-sm font-semibold text-charcoal hover:bg-charcoal hover:text-white">
                Save
              </button>
            </div>
          </form>

          <form action={deleteInquiry} className="rounded-[var(--radius-card)] border border-red-200 bg-red-50/50 p-5">
            <input type="hidden" name="id" value={q.id} />
            <p className="text-sm leading-relaxed text-muted">
              Delete this inquiry permanently, for example when the sender asks for their data to be erased.
            </p>
            <ConfirmDeleteButton />
          </form>
        </aside>
      </div>
    </article>
  );
}

export default function InquiryPage({ params }: PageProps<"/admin/inquiries/[id]">) {
  return (
    <div className="container-page py-12 md:py-16">
      <Link href="/admin/inquiries" className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-teal-700">
        <ArrowLeft aria-hidden="true" className="size-4" />
        All inquiries
      </Link>
      <Suspense fallback={<p className="text-muted">Loading inquiry…</p>}>
        <InquiryDetail params={params} />
      </Suspense>
    </div>
  );
}
