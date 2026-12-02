import Link from "next/link";
import { Check, Info } from "lucide-react";
import type { Product } from "@/content/products";
import { Section, SectionHeading } from "@/components/ui/section";
import { StatusBadge } from "@/components/ui/status-badge";
import { buttonClasses } from "@/components/ui/button-link";
import { ProductPreview } from "./product-preview";

export function ProductPage({ product }: { product: Product }) {
  const { page, accent } = product;
  return (
    <>
      <header className="on-dark text-white" style={{ backgroundColor: accent.deep }}>
        <div className="container-page grid items-center gap-12 py-16 md:py-20 lg:grid-cols-2 lg:py-24">
          <div>
            <nav aria-label="Breadcrumb" className="text-sm text-slate-300">
              <ol className="flex flex-wrap items-center gap-2">
                <li>
                  <Link href="/products" className="hover:text-white">
                    Products
                  </Link>
                </li>
                <li aria-hidden="true">/</li>
                <li aria-current="page" className="text-white">
                  {product.name}
                </li>
              </ol>
            </nav>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <p className="text-xs font-semibold uppercase tracking-[0.14em]" style={{ color: accent.secondary }}>
                {product.name} · {product.category}
              </p>
              <StatusBadge status={product.status} dark />
            </div>
            <h1 className="mt-4 text-h1 font-semibold">{page.h1}</h1>
            <p className="mt-5 max-w-xl text-lead text-slate-200">{page.intro}</p>
            <div className="mt-8">
              <Link href={product.inquiryHref} className={buttonClasses("light")}>
                {product.inquiryLabel}
              </Link>
            </div>
          </div>
          <div className="flex justify-center lg:justify-end">
            <ProductPreview product={product} />
          </div>
        </div>
      </header>

      <Section labelledBy="audience-title">
        <SectionHeading id="audience-title" eyebrow="Who it is for" title={page.audienceHeading} />
        <ul className="mt-12 grid gap-6 md:grid-cols-3">
          {page.audiences.map((segment) => (
            <li key={segment.title} className="rounded-[var(--radius-card)] border border-border bg-white p-6">
              <h3 className="text-lg font-semibold text-ink">{segment.title}</h3>
              <p className="mt-2 leading-relaxed text-muted">{segment.body}</p>
              <ul className="mt-4 grid gap-2">
                {segment.points.map((point) => (
                  <li key={point} className="flex gap-2 text-sm text-ink">
                    <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0" style={{ color: accent.primary }} />
                    {point}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </Section>

      <Section tone="surface" labelledBy="capabilities-title">
        <SectionHeading id="capabilities-title" eyebrow="Capabilities" title={page.capabilitiesHeading} />
        <p className="mt-6 flex max-w-3xl gap-3 rounded-lg border border-border bg-white p-4 text-sm leading-relaxed text-muted">
          <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-blue" />
          {page.capabilitiesNote}
        </p>
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {page.capabilities.map((capability) => (
            <li key={capability.title} className="rounded-[var(--radius-card)] border border-border bg-white p-6">
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-lg font-semibold text-ink">{capability.title}</h3>
                <span
                  className="shrink-0 rounded-full px-2 py-0.5 text-xs font-medium"
                  style={{ color: accent.primary, backgroundColor: `${accent.primary}14` }}
                >
                  Planned
                </span>
              </div>
              <p className="mt-2 leading-relaxed text-muted">{capability.body}</p>
            </li>
          ))}
        </ul>
        {page.notes.length > 0 ? (
          <ul className="mt-8 grid gap-1 text-sm text-muted">
            {page.notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        ) : null}
      </Section>

      <section aria-labelledby="product-cta-title" className="bg-white py-16 md:py-24">
        <div className="container-page">
          <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-border p-8 md:flex-row md:items-center md:p-12">
            <div className="max-w-xl">
              <h2 id="product-cta-title" className="text-2xl font-semibold tracking-tight text-ink md:text-3xl">
                Interested in {product.name}?
              </h2>
              <p className="mt-3 text-muted">
                Tell us about your organization or community and what you would like to see. We read every inquiry.
              </p>
            </div>
            <Link
              href={product.inquiryHref}
              className={buttonClasses("primary", "shrink-0")}
              style={{ backgroundColor: accent.primary }}
            >
              {product.inquiryLabel}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
