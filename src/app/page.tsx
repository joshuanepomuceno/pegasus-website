import type { Metadata } from "next";
import { company } from "@/content/company";
import { approachSteps, capabilities } from "@/content/capabilities";
import { ButtonLink } from "@/components/ui/button-link";
import { Section, SectionHeading } from "@/components/ui/section";
import { HeroBlueprint } from "@/components/sections/drawings";
import { ProductPortfolio } from "@/components/sections/product-panel";
import { FeatureGrid } from "@/components/sections/feature-grid";
import { Route } from "@/components/sections/route";
import { CtaBanner } from "@/components/sections/cta-banner";
import { capabilityIcons } from "@/components/sections/capability-icons";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <>
      {/* Hero: charcoal field, title in the quiet corner, blueprint bleeding to the edge */}
      <section aria-labelledby="hero-title" className="on-dark overflow-hidden bg-charcoal text-white">
        <div className="container-page grid gap-10 pt-14 md:pt-20 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-6 lg:pt-24">
          <div className="lg:pb-24">
            <p className="text-sm font-semibold tracking-[0.08em] text-teal">PHILIPPINE TECHNOLOGY VENTURE</p>
            <h1 id="hero-title" className="mt-4 text-display font-semibold text-balance">
              {company.tagline}
            </h1>
            <p className="mt-6 max-w-xl text-lead text-slate-300">
              We build business software for small and medium enterprises: content management, project
              management, HR, and accounting and CRM. Each starts from a Pegasus base application, tailored to the way
              your organization works, with custom modules and on-site setup where needed.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/products" variant="light" arrow>
                Explore our products
              </ButtonLink>
              <ButtonLink href="/contact?type=quote" variant="outline-light">
                Request a quote
              </ButtonLink>
            </div>
          </div>
          <figure className="hero-bleed relative self-end">
            <HeroBlueprint className="block h-auto w-full" />
            <figcaption className="absolute right-4 top-2 text-sm text-slate-300 lg:right-[max(2rem,calc((100vw-75rem)/2+2rem))]">
              Illustrative concept
            </figcaption>
          </figure>
        </div>
      </section>

      {/* What we build */}
      <Section labelledBy="build-title">
        <SectionHeading
          id="build-title"
          layout="split"
          title="Software for real-world challenges."
          lead="Four base applications for the everyday operations of SMEs, each one ready to be fitted to your organization."
        />
        <div className="mt-12">
          <ProductPortfolio />
        </div>
      </Section>

      {/* Capabilities */}
      <Section tone="surface" labelledBy="capabilities-title">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeading
              id="capabilities-title"
              title="Engineering that starts with the problem."
              lead="The disciplines behind our applications and the way we tailor them."
            />
          </div>
          <div className="lg:col-span-8">
            <FeatureGrid items={capabilities.map((c) => ({ ...c, icon: capabilityIcons[c.key] }))} />
          </div>
        </div>
      </Section>

      {/* Approach */}
      <Section tone="charcoal" labelledBy="approach-title">
        <SectionHeading
          id="approach-title"
          layout="split"
          dark
          title="From base application to the right fit."
          lead="No two organizations work the same way. We start from a proven base and tailor it to yours."
        />
        <div className="mt-14">
          <Route steps={approachSteps} dark loop="The fit keeps improving as your organization grows." />
        </div>
      </Section>

      {/* Company introduction */}
      <Section labelledBy="company-title">
        <SectionHeading
          id="company-title"
          layout="split"
          title="Built in the Philippines. Designed to grow."
          lead="Pegasus brings together product thinking, software architecture and business operations to build software for Philippine SMEs, with the ambition of serving international markets as well."
          action={
            <ButtonLink href="/about" variant="secondary" arrow>
              About Pegasus
            </ButtonLink>
          }
        />
      </Section>

      <CtaBanner
        id="final-cta-title"
        title="Have a problem worth solving?"
        body="Tell us what you are building, what your organization needs, or how you would like to collaborate."
        cta={{ label: "Request a quote", href: "/contact?type=quote" }}
        secondary={{ label: "Ask a question", href: "/contact" }}
      />
    </>
  );
}
