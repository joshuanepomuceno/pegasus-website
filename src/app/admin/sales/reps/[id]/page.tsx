import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RefreshCw, Trash2 } from "lucide-react";
import { getRedis } from "@/lib/redis";
import { getRepFrom } from "@/lib/sales-repo";
import { getSalesSecret, repFullName, repLinks, repPhotoUrl } from "@/lib/sales";
import { getSiteUrl } from "@/lib/site";
import { RepForm } from "@/components/sales/rep-form";
import { deleteRepAction, replaceLinkAction } from "../../actions";
import { BackLink, SignInRequired, SuccessNotice, isAdminRequest } from "../../admin-shell";

// Per-rep admin page rendered on request (its path is only known at runtime).
export const instant = false;

export const metadata: Metadata = { title: "Edit sales rep", robots: { index: false, follow: false } };

const notices: Record<string, string> = {
  "link-replaced": "New link issued. The old QR code, NFC card and open sessions no longer work — have the rep open their My card page again, and rewrite any NFC card.",
  "confirm-delete": "To delete, tick the confirmation box first.",
};

async function EditRep({ params, searchParams }: PageProps<"/admin/sales/reps/[id]">) {
  if (!(await isAdminRequest())) return <SignInRequired />;
  const { id } = await params;
  const notice = (await searchParams).notice;
  const client = await getRedis();
  const rep = client ? await getRepFrom(client, id) : null;
  if (!rep) notFound();

  const name = repFullName(rep);
  const secret = getSalesSecret();
  const links = secret ? repLinks(rep, secret, getSiteUrl()) : null;

  return (
    <section aria-labelledby="edit-rep" className="container-page py-10 md:py-14">
      <div className="mx-auto grid max-w-2xl gap-8">
        <div>
          <BackLink />
          <h1 id="edit-rep" className="mt-4 text-h2 font-semibold text-ink">
            {name}
          </h1>
          {links ? (
            <p className="mt-2 text-muted">
              <a href={links.card} className="font-semibold text-teal-700 underline underline-offset-4">
                Open My card (QR code)
              </a>
            </p>
          ) : null}
        </div>

        {typeof notice === "string" && notices[notice] ? <SuccessNotice>{notices[notice]}</SuccessNotice> : null}

        <RepForm rep={rep} photoUrl={repPhotoUrl(rep)} />

        <div className="grid gap-4 border-t border-border pt-8">
          <h2 className="text-lg font-semibold text-ink">Links and removal</h2>

          {links ? (
            <div className="rounded-[var(--radius-card)] border border-border p-5">
              <p className="font-semibold text-ink">Link to write to an NFC card</p>
              <p className="mt-2 rounded bg-surface p-2 font-mono text-xs break-all text-ink">{links.nfc}</p>
            </div>
          ) : null}

          <form action={replaceLinkAction} className="rounded-[var(--radius-card)] border border-border p-5">
            <input type="hidden" name="id" value={rep.id} />
            <p className="font-semibold text-ink">Lost phone or NFC card?</p>
            <p className="mt-1 text-sm text-muted">
              Issue a new link. The current QR code and NFC card stop working straight away. Statistics are kept.
            </p>
            <button type="submit" className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-lg border border-border bg-white px-4 font-semibold text-ink hover:bg-surface">
              <RefreshCw aria-hidden="true" className="size-4" />
              Issue a new link
            </button>
          </form>

          <form action={deleteRepAction} className="rounded-[var(--radius-card)] border border-red-200 p-5">
            <input type="hidden" name="id" value={rep.id} />
            <p className="font-semibold text-ink">Delete {name}</p>
            <p className="mt-1 text-sm text-muted">
              Removes the rep and their photo. Their links stop working. Past statistics stay on the stats page, marked
              “removed”. To pause a rep instead, untick Active above.
            </p>
            <label className="mt-4 flex items-center gap-3 text-sm text-ink">
              <input type="checkbox" name="confirm" className="size-5 accent-red-700" />
              Yes, delete this rep
            </label>
            <button type="submit" className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-lg bg-red-700 px-4 font-semibold text-white hover:bg-red-800">
              <Trash2 aria-hidden="true" className="size-4" />
              Delete rep
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

export default function EditRepPage(props: PageProps<"/admin/sales/reps/[id]">) {
  return (
    <Suspense fallback={<div aria-busy="true" className="container-page min-h-[50vh] py-14" />}>
      <EditRep {...props} />
    </Suspense>
  );
}
