import Link from "next/link";
import { isPrivacyNoticePublishable, privacy } from "@/content/privacy";
import { pageMetadata } from "@/lib/metadata";
import { PageHeader } from "@/components/ui/page-header";

export const metadata = pageMetadata({
  title: "Privacy",
  description: "How the Pegasus website handles personal information.",
  path: "/privacy",
});

function CurrentPractice() {
  return (
    <div className="space-y-6 text-ink">
      <h2 className="text-2xl font-semibold tracking-tight">Our current practice</h2>
      <ul className="list-disc space-y-3 pl-5 leading-relaxed text-muted">
        <li>This website does not currently collect personal information through forms.</li>
        <li>We do not use advertising, analytics or other non-essential cookies or tracking on this website.</li>
        <li>
          Like most websites, our hosting provider processes basic technical information (such as IP addresses) in
          server logs to deliver and secure the site.
        </li>
      </ul>
      <p className="leading-relaxed text-muted">
        We will publish a full privacy notice — identifying the personal information controller, how inquiries are
        processed, who receives them, how long they are kept and how you can exercise your rights under the Philippine
        Data Privacy Act of 2012 — before we begin accepting inquiries through this website.
      </p>
      <p className="leading-relaxed text-muted">
        See our <Link href="/contact" className="font-medium text-teal-700 underline underline-offset-4">contact page</Link>{" "}
        for the current status of online inquiries.
      </p>
    </div>
  );
}

export default function PrivacyPage() {
  const notice = isPrivacyNoticePublishable() ? privacy.notice : null;
  return (
    <>
      <PageHeader
        title={notice ? "Privacy notice" : "Privacy"}
        lead={
          notice
            ? `Effective ${notice.effectiveDate}. Personal information controller: ${notice.controller}.`
            : "We take a minimal approach to personal information on this website."
        }
      />
      <div className="container-page py-16 md:py-20">
        <div className="max-w-3xl">
          {notice ? (
            <div className="space-y-10">
              {notice.sections.map((section) => (
                <section key={section.heading}>
                  <h2 className="text-2xl font-semibold tracking-tight text-ink">{section.heading}</h2>
                  {section.paragraphs.map((p) => (
                    <p key={p} className="mt-4 leading-relaxed text-muted">
                      {p}
                    </p>
                  ))}
                  {section.items ? (
                    <ul className="mt-4 list-disc space-y-2 pl-5 leading-relaxed text-muted">
                      {section.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  ) : null}
                </section>
              ))}
              <section>
                <h2 className="text-2xl font-semibold tracking-tight text-ink">Contact</h2>
                <p className="mt-4 leading-relaxed text-muted">{notice.contact}</p>
              </section>
            </div>
          ) : (
            <CurrentPractice />
          )}
        </div>
      </div>
    </>
  );
}
