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
        title="Building technology with a long-term perspective."
        lead="Pegasus is a product-focused technology venture founded around a simple idea: practical, well-made software can improve how people work, play and connect."
      />

      <Section labelledBy="mission-title">
        <h2 id="mission-title" className="sr-only">
          Mission and vision
        </h2>
        <dl className="grid gap-x-12 md:grid-cols-2">
          <div className="border-t-2 border-blue py-8">
            <dt className="text-sm font-semibold text-blue">Our mission</dt>
            <dd className="mt-4 text-2xl font-medium leading-snug tracking-tight text-ink md:text-[1.75rem]">
              {company.mission}
            </dd>
          </div>
          <div className="border-t-2 border-navy py-8">
            <dt className="text-sm font-semibold text-navy">Our vision</dt>
            <dd className="mt-4 text-2xl font-medium leading-snug tracking-tight text-ink md:text-[1.75rem]">
              {company.vision}
            </dd>
          </div>
        </dl>
      </Section>

      <Section tone="surface" labelledBy="model-title">
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <SectionHeading id="model-title" title="A product-led model." />
          </div>
          <div className="space-y-5 text-lead text-muted lg:col-span-7">
            <p>
              Pegasus builds, owns and commercializes its own software products. Our initiatives span sports
              technology and business software for content, projects, people, and accounting and customer
              relationships. These are different domains connected by the same goal: reduce friction for the people
              doing the work.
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
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeading id="values-title" title="What guides our work." />
          </div>
          <div className="lg:col-span-8">
            <FeatureGrid items={[...company.values]} />
          </div>
        </div>
      </Section>

      <Section tone="navy" labelledBy="principles-title">
        <SectionHeading
          id="principles-title"
          layout="split"
          dark
          title="Principles we build by."
          lead="Modern tools make it possible to move quickly. These principles keep that speed pointed in the right direction."
        />
        <div className="mt-12">
          <FeatureGrid items={[...engineeringPrinciples]} dark />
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
