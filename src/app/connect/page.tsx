import { Suspense } from "react";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { after, connection } from "next/server";
import { Clock, LinkIcon } from "lucide-react";
import { company } from "@/content/company";
import { isContactFormEnabled } from "@/lib/contact";
import { SALES_COOKIE, getSalesSecret, readSession, repFullName } from "@/lib/sales";
import { ButtonLink } from "@/components/ui/button-link";
import { ContactForm } from "@/components/contact/contact-form";
import { RepProfile } from "@/components/sales/rep-profile";
import { parseInterestParam } from "@/lib/validation";
import { recordSalesEvent } from "@/lib/sales-stats";
import { listReps } from "@/lib/sales-repo";

export const metadata: Metadata = {
  title: "Connect with Pegasus",
  description: "Your Pegasus sales representative's contact details and inquiry form.",
  robots: { index: false, follow: false },
};

function LinkNotValid() {
  return (
    <section aria-labelledby="connect-invalid" className="container-page py-20 md:py-28">
      <div className="max-w-xl">
        <LinkIcon aria-hidden="true" className="size-8 text-teal-700" />
        <h1 id="connect-invalid" className="mt-4 text-h2 font-semibold text-ink">
          This link has expired or is no longer active.
        </h1>
        <p className="mt-4 text-lead text-muted">
          Sales rep pages open from a rep’s QR code or NFC tap and stay available for 24 hours. Ask your Pegasus
          representative to share it again, or reach us through our contact page.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/contact">Contact {company.shortName}</ButtonLink>
          <ButtonLink href="/products" variant="secondary">
            Explore our products
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}

function FormNotOpen({ email, firstName }: { email: string; firstName: string }) {
  return (
    <div className="rounded-[var(--radius-card)] border border-border bg-surface p-6">
      <Clock aria-hidden="true" className="size-6 text-teal-700" />
      <p className="mt-3 font-semibold text-ink">Online inquiries are not open yet.</p>
      <p className="mt-2 leading-relaxed text-muted">
        In the meantime, email {firstName} directly at{" "}
        <a className="font-medium text-teal-700 underline underline-offset-4" href={`mailto:${email}`}>
          {email}
        </a>
        .
      </p>
    </div>
  );
}

async function ConnectContent() {
  // Session expiry is checked against the current time, so render per request.
  await connection();
  const session = readSession((await cookies()).get(SALES_COOKIE)?.value, getSalesSecret(), (await listReps()).reps);
  if (!session) return <LinkNotValid />;

  const { rep } = session;
  after(() => recordSalesEvent(rep.id, "view"));
  return (
    <>
      <RepProfile rep={rep} />
      <section aria-labelledby="connect-cta" className="container-page py-12 md:py-16">
        <div className="mx-auto max-w-2xl">
          <p className="text-sm font-semibold tracking-wide text-teal-700 uppercase">Next step</p>
          <h2 id="connect-cta" className="mt-2 text-h2 font-semibold text-ink">
            {rep.cta.headline}
          </h2>
          {rep.cta.body ? <p className="mt-3 text-lead text-muted">{rep.cta.body}</p> : null}
          <div className="mt-8">
            {isContactFormEnabled() ? (
              <ContactForm
                initialInterest={parseInterestParam(rep.cta.interest)}
                repName={repFullName(rep)}
                submitLabel={rep.cta.button}
              />
            ) : (
              <FormNotOpen email={rep.workEmail} firstName={rep.firstName} />
            )}
          </div>
        </div>
      </section>
    </>
  );
}

function ConnectLoading() {
  return (
    <div aria-busy="true" aria-label="Loading" className="bg-charcoal">
      <div className="container-page py-14">
        <div className="mx-auto flex max-w-2xl items-center gap-5">
          <span className="size-24 animate-pulse rounded-full bg-white/10" />
          <span className="h-8 w-56 animate-pulse rounded bg-white/10" />
        </div>
      </div>
    </div>
  );
}

export default function ConnectPage() {
  return (
    <Suspense fallback={<ConnectLoading />}>
      <ConnectContent />
    </Suspense>
  );
}
