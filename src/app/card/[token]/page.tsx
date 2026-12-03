import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { company } from "@/content/company";
import { findRepByCardToken, getSalesSecret, repFullName, repLinks } from "@/lib/sales";
import { getSiteUrl } from "@/lib/site";
import { listReps } from "@/lib/sales-repo";
import { RepAvatar } from "@/components/sales/rep-profile";
import { ShareLinkButtons } from "@/components/sales/copy-link-button";

// Private per-rep page rendered on request: its path is only known at runtime,
// so the site header's usePathname() may block instead of prerendering a shell.
export const instant = false;

export const metadata: Metadata = {
  title: "My card",
  robots: { index: false, follow: false },
};

/**
 * A rep's own "My card" screen: a full-width QR code the customer scans, plus
 * copy/share for chat apps and the link to write to an NFC card. Private to
 * the rep — the address is printed by `npm run sales:links`.
 */
async function MyCard({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const secret = getSalesSecret();
  const rep = secret ? findRepByCardToken(token, secret, (await listReps()).reps) : null;
  if (!rep || !secret) notFound();

  const links = repLinks(rep, secret, getSiteUrl());
  const qrSvg = await QRCode.toString(links.qr, { type: "svg", errorCorrectionLevel: "M", margin: 2 });
  const name = repFullName(rep);

  return (
    <section aria-labelledby="card-name" className="container-page py-8 md:py-12">
      <div className="mx-auto max-w-sm">
        <div className="flex items-center gap-4">
          <RepAvatar rep={rep} size={56} />
          <div>
            <h1 id="card-name" className="text-xl font-semibold text-ink">
              {name}
            </h1>
            <p className="text-sm text-muted">
              {rep.title} · {company.displayName}
            </p>
          </div>
        </div>

        <figure className="mt-6 rounded-[var(--radius-card)] border border-border bg-white p-4 shadow-sm">
          <div
            role="img"
            aria-label={`QR code that opens ${name}'s contact page`}
            className="[&>svg]:h-auto [&>svg]:w-full"
            dangerouslySetInnerHTML={{ __html: qrSvg }}
          />
          <figcaption className="mt-2 text-center text-sm font-medium text-ink">Scan with your phone camera</figcaption>
        </figure>

        <div className="mt-6">
          <ShareLinkButtons url={links.share} name={name} />
        </div>

        <div className="mt-8 grid gap-4 text-sm leading-relaxed text-muted">
          <p>
            <span className="font-semibold text-ink">Tip:</span> take a screenshot of this QR code and set it as your
            lock screen, so customers can scan it without you unlocking your phone.
          </p>
          <details className="rounded-lg border border-border bg-surface p-4">
            <summary className="cursor-pointer font-semibold text-ink">Writing an NFC card</summary>
            <p className="mt-2">
              In an NFC writing app (for example NFC Tools), add a <strong>URL</strong> record with this address. Don’t
              lock the card, so it can be updated later.
            </p>
            <p className="mt-2 rounded bg-white p-2 font-mono text-xs break-all text-ink">{links.nfc}</p>
          </details>
          <p>Keep this page private. It shows your personal QR code; inquiries from it are tagged to you.</p>
        </div>
      </div>
    </section>
  );
}

export default function MyCardPage({ params }: PageProps<"/card/[token]">) {
  return (
    <Suspense fallback={<div aria-busy="true" className="container-page min-h-[60vh] py-12" />}>
      <MyCard params={params} />
    </Suspense>
  );
}
