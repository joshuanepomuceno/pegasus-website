import Link from "next/link";
import { Check, Info } from "lucide-react";
import type { Product } from "@/content/products";
import { Section, SectionHeading } from "@/components/ui/section";
import { StatusBadge } from "@/components/ui/status-badge";
import { ButtonLink } from "@/components/ui/button-link";
import { ProductDrawing } from "./product-panel";
import { FeatureGrid } from "./feature-grid";
import { tailoringAreas } from "@/content/capabilities";

export function ProductPage({ product }: { product: Product }) {
  const { page, accent } = product;
  return (
    <>
      <header className="on-dark overflow-hidden text-white" style={{ backgroundColor: accent.deep }}>
        <div className="container-page grid items-center gap-12 py-14 md:py-20 lg:grid-cols-[minmax(0,6fr)_minmax(0,6fr)] lg:py-24">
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
              <p className="text-sm font-medium" style={{ color: accent.secondary }}>
                {product.category}
              </p>
              <StatusBadge status={product.status} dark />
            </div>
            <h1 className="mt-4 text-h1 font-semibold text-balance">{page.h1}</h1>
            <p className="mt-5 max-w-xl text-lead text-slate-200">{page.intro}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              {product.quoteHref ? (
                <>
                  <ButtonLink href={product.quoteHref} variant="light" arrow>
                    Request a quote
                  </ButtonLink>
                  <ButtonLink href={product.inquiryHref} variant="outline-light">
                    Ask a question
                  </ButtonLink>
                </>
              ) : (
                <ButtonLink href={product.inquiryHref} variant="light">
                  {product.inquiryLabel}
                </ButtonLink>
              )}
            </div>
          </div>
          <figure>
            <ProductDrawing product={product} className="w-full" motion="load" />
            <figcaption className="mt-4 text-sm text-slate-300">Illustrative concept, not a product screenshot</figcaption>
          </figure>
        </div>
      </header>

      <Section labelledBy="audience-title">
        <SectionHeading id="audience-title" title={page.audienceHeading} />
        <ul className="mt-10 grid gap-x-10 md:grid-cols-3">
          {page.audiences.map((segment) => (
            <li key={segment.title} className="border-t-2 py-6" style={{ borderColor: accent.primary }}>
              <h3 className="text-xl font-semibold text-ink">{segment.title}</h3>
              <p className="mt-2 leading-relaxed text-muted">{segment.body}</p>
              <ul className="mt-4 grid gap-2">
                {segment.points.map((point) => (
                  <li key={point} className="flex gap-2 text-ink">
                    <Check aria-hidden="true" className="mt-1 size-4 shrink-0" style={{ color: accent.primary }} />
                    {point}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </Section>

      <Section tone="surface" labelledBy="capabilities-title">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeading id="capabilities-title" title={page.capabilitiesHeading} />
            <p className="mt-6 flex gap-3 text-sm leading-relaxed text-muted">
              <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-teal-700" />
              <span>{page.capabilitiesNote}</span>
            </p>
            {page.notes.length > 0 ? (
              <ul className="mt-4 grid gap-2 pl-7 text-sm leading-relaxed text-muted">
                {page.notes.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
            ) : null}
          </div>
          <ul className="grid gap-x-10 md:grid-cols-2 lg:col-span-8">
            {page.capabilities.map((capability) => (
              <li key={capability.title} className="border-t border-border py-6">
                <h3 className="text-lg font-semibold text-ink">{capability.title}</h3>
                <p className="mt-1.5 leading-relaxed text-muted">{capability.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      {product.slug !== "tarapickle" ? (
        <Section labelledBy="tailoring-title">
          <SectionHeading
            id="tailoring-title"
            layout="split"
            title="Tailored to your organization."
            lead={`${product.name} is a base application. We fit it to how your organization works, from configuration to custom modules and on-site setup, instead of asking you to change the way you work.`}
          />
          <div className="mt-10">
            <FeatureGrid items={[...tailoringAreas]} />
          </div>
        </Section>
      ) : null}

      <section aria-labelledby="product-cta-title" className="on-dark text-white" style={{ backgroundColor: accent.deep }}>
        <div className="container-page flex flex-col items-start justify-between gap-8 py-16 md:flex-row md:items-center md:py-20">
          <div className="max-w-xl">
            <h2 id="product-cta-title" className="text-h2 font-semibold">
              Interested in {product.name}?
            </h2>
            <p className="mt-3 text-lead text-slate-300">
              {product.quoteHref
                ? "Tell us about your organization and how you work. We will come back with a quote for the base application, any tailoring or custom modules, and on-site setup."
                : "Tell us about your organization or community and what you would like to see."}
            </p>
          </div>
          <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
            {product.quoteHref ? (
              <>
                <ButtonLink href={product.quoteHref} variant="light" arrow>
                  Request a quote
                </ButtonLink>
                <ButtonLink href={product.inquiryHref} variant="outline-light">
                  {product.inquiryLabel}
                </ButtonLink>
              </>
            ) : (
              <ButtonLink href={product.inquiryHref} variant="light" arrow>
                {product.inquiryLabel}
              </ButtonLink>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
