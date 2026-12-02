import type { Metadata } from "next";
import { company } from "@/content/company";
import { productList } from "@/content/products";
import { approachSteps, capabilities } from "@/content/capabilities";
import { ButtonLink } from "@/components/ui/button-link";
import { Eyebrow, Section, SectionHeading } from "@/components/ui/section";
import { HeroVisual } from "@/components/sections/hero-visual";
import { ProductCard } from "@/components/sections/product-card";
import { FeatureGrid } from "@/components/sections/feature-grid";
import { CtaBanner } from "@/components/sections/cta-banner";
import { capabilityIcons } from "@/components/sections/capability-icons";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section aria-labelledby="hero-title" className="border-b border-border bg-white">
        <div className="container-page grid items-center gap-12 py-16 md:py-20 lg:grid-cols-2 lg:gap-16 lg:py-28">
          <div>
            <Eyebrow>Philippine technology venture</Eyebrow>
            <h1 id="hero-title" className="mt-4 text-display font-semibold text-ink">
              {company.tagline}
            </h1>
            <p className="mt-6 max-w-xl text-lead text-muted">
              We build software products that simplify complex operations, connect communities and help businesses
              move forward. Our approach brings together thoughtful design, modern engineering and intelligent
              automation.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/products" arrow>
                Explore our products
              </ButtonLink>
              <ButtonLink href="/contact" variant="secondary">
                Work with us
              </ButtonLink>
            </div>
          </div>
          <HeroVisual />
        </div>
      </section>

      {/* What we build */}
      <Section tone="surface" labelledBy="build-title">
        <SectionHeading
          id="build-title"
          eyebrow="What we build"
          title="Software for real-world challenges."
          lead="From sports communities to workplace operations, we focus on practical solutions designed around the people who use them."
        />
        <ul className="mt-12 grid gap-6 md:grid-cols-2">
          {productList.map((product) => (
            <li key={product.slug}>
              <ProductCard product={product} />
            </li>
          ))}
        </ul>
      </Section>

      {/* Capabilities */}
      <Section labelledBy="capabilities-title">
        <SectionHeading
          id="capabilities-title"
          eyebrow="Capabilities"
          title="Engineering that starts with the problem."
          lead="The disciplines we bring together as we build our products and explore engagements with organizations."
        />
        <div className="mt-12">
          <FeatureGrid items={capabilities.map((c) => ({ ...c, icon: capabilityIcons[c.key] }))} />
        </div>
      </Section>

      {/* Approach */}
      <Section tone="surface" labelledBy="approach-title">
        <SectionHeading
          id="approach-title"
          eyebrow="Our approach"
          title="From idea to meaningful impact."
          lead="The engineering philosophy we apply to every product we build."
        />
        <div className="mt-12">
          <FeatureGrid items={[...approachSteps]} numbered />
        </div>
      </Section>

      {/* Company introduction */}
      <Section labelledBy="company-title">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <SectionHeading
              id="company-title"
              eyebrow="About Pegasus"
              title="Built in the Philippines. Designed to grow."
              lead="Pegasus brings together product thinking, software architecture and business operations with the ambition of building technology that can serve local and international markets."
            />
          </div>
          <div className="lg:col-span-5 lg:text-right">
            <ButtonLink href="/about" variant="secondary" arrow>
              About Pegasus
            </ButtonLink>
          </div>
        </div>
      </Section>

      <CtaBanner
        id="final-cta-title"
        title="Have a problem worth solving?"
        body="Tell us what you are building, what your organization needs, or how you would like to collaborate."
        cta={{ label: "Start a conversation", href: "/contact" }}
      />
    </>
  );
}
