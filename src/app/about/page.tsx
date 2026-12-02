import { company, featureFlags } from "@/content/company";
import { engineeringPrinciples } from "@/content/capabilities";
import { pageMetadata } from "@/lib/metadata";
import { PageHeader } from "@/components/ui/page-header";
import { Section, SectionHeading } from "@/components/ui/section";
import { FeatureGrid } from "@/components/sections/feature-grid";
import { CtaBanner } from "@/components/sections/cta-banner";
import { Leadership } from "./leadership";

export const metadata = pageMetadata({
  title: "About",
  description:
    "Pegasus is a product-focused Philippine technology venture building practical software that improves how people work, play and connect.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="About Pegasus"
        title="Building technology with a long-term perspective."
        lead="Pegasus is a product-focused technology venture founded around a simple idea: practical, well-made software can improve how people work, play and connect."
      />

      <Section labelledBy="mission-title">
        <h2 id="mission-title" className="sr-only">
          Mission and vision
        </h2>
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-[var(--radius-card)] border border-border bg-white p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue">Mission</p>
            <p className="mt-4 text-xl font-medium leading-snug text-ink">{company.mission}</p>
          </div>
          <div className="on-dark rounded-[var(--radius-card)] bg-navy p-8 text-white">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-light-blue">Vision</p>
            <p className="mt-4 text-xl font-medium leading-snug">{company.vision}</p>
          </div>
        </div>
      </Section>

      <Section tone="surface" labelledBy="model-title">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading id="model-title" eyebrow="How we work" title="A product-led model." />
          </div>
          <div className="space-y-5 text-lead text-muted lg:col-span-7">
            <p>
              Pegasus builds, owns and commercializes its own software products. Our initial initiatives span sports
              technology and enterprise HR software — two very different domains connected by the same goal: reduce
              friction for the people doing the work.
            </p>
            <p>
              Owning our products means we think about the long term: how software will be maintained, how it will
              scale and how it will earn the trust of the people who rely on it. Alongside our products, we intend to
              offer selective engagements where our engineering approach is a good fit.
            </p>
          </div>
        </div>
      </Section>

      <Section labelledBy="values-title">
        <SectionHeading id="values-title" eyebrow="Values" title="What guides our work." />
        <div className="mt-12">
          <FeatureGrid items={[...company.values]} columns={3} />
        </div>
      </Section>

      <Section tone="surface" labelledBy="principles-title">
        <SectionHeading
          id="principles-title"
          eyebrow="Responsible engineering"
          title="Principles we build by."
          lead="Modern tools make it possible to move quickly. These principles keep that speed pointed in the right direction."
        />
        <div className="mt-12">
          <FeatureGrid items={[...engineeringPrinciples]} columns={2} />
        </div>
      </Section>

      {featureFlags.showLeadership ? <Leadership /> : null}

      <CtaBanner
        id="about-cta-title"
        title="Interested in what we are building?"
        body="We would like to hear from potential customers, partners and early adopters."
        cta={{ label: "Get in touch", href: "/contact" }}
      />
    </>
  );
}
