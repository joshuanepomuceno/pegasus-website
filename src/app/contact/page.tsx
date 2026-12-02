import { Suspense } from "react";
import { Clock } from "lucide-react";
import { company } from "@/content/company";
import { productList } from "@/content/products";
import { isContactFormEnabled } from "@/lib/contact";
import { pageMetadata } from "@/lib/metadata";
import { PageHeader } from "@/components/ui/page-header";
import { ButtonLink } from "@/components/ui/button-link";
import { ContactForm, ContactFormFromParams } from "@/components/contact/contact-form";

export const metadata = pageMetadata({
  title: "Contact",
  description: "Product, business and partnership inquiries for Pegasus, TaraPickle and Pegasus Hephaestus.",
  path: "/contact",
});

function InquiriesNotOpen() {
  return (
    <div className="rounded-[var(--radius-card)] border border-border bg-surface p-8">
      <Clock aria-hidden="true" className="size-7 text-blue" />
      <h2 className="mt-4 text-2xl font-semibold tracking-tight text-ink">Online inquiries are not open yet.</h2>
      <p className="mt-3 leading-relaxed text-muted">
        We are finalizing our inquiry process and privacy notice. To protect your information, this form will only
        open once messages can be delivered securely and our privacy notice has been published.
      </p>
      {company.publicEmail ? (
        <p className="mt-4 leading-relaxed text-muted">
          In the meantime, you can reach us at{" "}
          <a className="font-medium text-blue underline underline-offset-4" href={`mailto:${company.publicEmail}`}>
            {company.publicEmail}
          </a>
          .
        </p>
      ) : null}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <ButtonLink href="/products" variant="secondary">
          Explore our products
        </ButtonLink>
        <ButtonLink href="/privacy" variant="ghost">
          Read about our privacy practice
        </ButtonLink>
      </div>
    </div>
  );
}

export default function ContactPage() {
  const formEnabled = isContactFormEnabled();

  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Start a conversation."
        lead="Tell us what you are building, what your organization needs, or how you would like to collaborate."
      />
      <div className="container-page py-16 md:py-20">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            {formEnabled ? (
              <Suspense fallback={<ContactForm />}>
                <ContactFormFromParams />
              </Suspense>
            ) : (
              <InquiriesNotOpen />
            )}
          </div>
          <aside aria-labelledby="topics-title" className="lg:col-span-5">
            <h2 id="topics-title" className="text-lg font-semibold text-ink">
              What we would like to hear about
            </h2>
            <ul className="mt-5 grid gap-4">
              {productList.map((product) => (
                <li key={product.slug} className="rounded-[var(--radius-card)] border border-border p-5">
                  <p className="font-semibold text-ink">{product.name}</p>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{product.summary}</p>
                </li>
              ))}
              <li className="rounded-[var(--radius-card)] border border-border p-5">
                <p className="font-semibold text-ink">Partnerships and engagements</p>
                <p className="mt-1 text-sm leading-relaxed text-muted">
                  Collaboration ideas, or a software requirement your organization would like to discuss.
                </p>
              </li>
            </ul>
          </aside>
        </div>
      </div>
    </>
  );
}
