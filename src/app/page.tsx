import type { Metadata } from "next";
import { company } from "@/content/company";
import { productList } from "@/content/products";
import { approachSteps, capabilities } from "@/content/capabilities";
import { ButtonLink } from "@/components/ui/button-link";
import { Section, SectionHeading } from "@/components/ui/section";
import { HeroBlueprint } from "@/components/sections/drawings";
import { ProductPanel } from "@/components/sections/product-panel";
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
      {/* Hero: navy field, title in the quiet corner, blueprint bleeding to the edge */}
      <section aria-labelledby="hero-title" className="on-dark overflow-hidden bg-navy text-white">
        <div className="container-page grid gap-10 pt-14 md:pt-20 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-6 lg:pt-24">
          <div className="lg:pb-24">
            <p className="text-sm font-semibold tracking-[0.08em] text-light-blue">PHILIPPINE TECHNOLOGY VENTURE</p>
            <h1 id="hero-title" className="mt-4 text-display font-semibold text-balance">
              {company.tagline}
            </h1>
            <p className="mt-6 max-w-xl text-lead text-slate-300">
              We build software products that simplify complex operations, connect communities and help businesses
              move forward. Our approach brings together thoughtful design, modern engineering and intelligent
              automation.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/products" variant="light" arrow>
                Explore our products
              </ButtonLink>
              <ButtonLink href="/contact" variant="outline-light">
                Work with us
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
          lead="From sports communities to workplace operations, we focus on practical solutions designed around the people who use them."
        />
        <ul className="mt-12 grid gap-6 md:grid-cols-2">
          {productList.map((product) => (
            <li key={product.slug}>
              <ProductPanel product={product} />
            </li>
          ))}
        </ul>
      </Section>

      {/* Capabilities */}
      <Section tone="surface" labelledBy="capabilities-title">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeading
              id="capabilities-title"
              title="Engineering that starts with the problem."
              lead="The disciplines we bring together as we build our products."
            />
          </div>
          <div className="lg:col-span-8">
            <FeatureGrid items={capabilities.map((c) => ({ ...c, icon: capabilityIcons[c.key] }))} />
          </div>
        </div>
      </Section>

      {/* Approach */}
      <Section tone="navy" labelledBy="approach-title">
        <SectionHeading
          id="approach-title"
          layout="split"
          dark
          title="From idea to meaningful impact."
          lead="The engineering philosophy we apply to every product we build."
        />
        <div className="mt-14">
          <Route steps={approachSteps} dark loop="Each release feeds what we discover next." />
        </div>
      </Section>

      {/* Company introduction */}
      <Section labelledBy="company-title">
        <SectionHeading
          id="company-title"
          layout="split"
          title="Built in the Philippines. Designed to grow."
          lead="Pegasus brings together product thinking, software architecture and business operations with the ambition of building technology that can serve local and international markets."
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
        cta={{ label: "Start a conversation", href: "/contact" }}
      />
    </>
  );
}
