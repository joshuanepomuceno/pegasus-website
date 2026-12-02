import { engagementAreas, engagementProcess } from "@/content/capabilities";
import { pageMetadata } from "@/lib/metadata";
import { PageHeader } from "@/components/ui/page-header";
import { Section, SectionHeading } from "@/components/ui/section";
import { ButtonLink } from "@/components/ui/button-link";
import { FeatureGrid } from "@/components/sections/feature-grid";
import { CtaBanner } from "@/components/sections/cta-banner";
import { capabilityIcons } from "@/components/sections/capability-icons";

export const metadata = pageMetadata({
  title: "Solutions",
  description:
    "Potential engagement areas with Pegasus: software product development, workflow automation, application integration and implementation support.",
  path: "/solutions",
});

export default function SolutionsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Solutions"
        title="Practical technology for evolving organizations."
        lead="Our focus is building our own products. Alongside them, we are open to selective engagements where our approach to engineering can help an organization solve a well-defined problem."
      >
        <div className="mt-8">
          <ButtonLink href="/contact?interest=solutions" arrow>
            Discuss your requirements
          </ButtonLink>
        </div>
      </PageHeader>

      <Section labelledBy="areas-title">
        <SectionHeading
          id="areas-title"
          eyebrow="Potential engagement areas"
          title="Where we can help."
          lead="Engagements are considered case by case, subject to fit and capacity."
        />
        <div className="mt-12">
          <FeatureGrid
            items={engagementAreas.map((a) => ({ ...a, icon: capabilityIcons[a.key] }))}
            columns={2}
          />
        </div>
      </Section>

      <Section tone="surface" labelledBy="process-title">
        <SectionHeading
          id="process-title"
          eyebrow="Discovery first"
          title="How an engagement would work."
          lead="We start by understanding the problem before proposing any solution. There is no commitment until both sides agree on scope."
        />
        <ol className="mt-12 grid gap-4 md:grid-cols-5">
          {engagementProcess.map((step, index) => (
            <li key={step.title} className="relative rounded-[var(--radius-card)] border border-border bg-white p-6">
              <span className="font-mono text-sm font-medium text-blue">{String(index + 1).padStart(2, "0")}</span>
              <h3 className="mt-3 text-lg font-semibold text-ink">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{step.body}</p>
            </li>
          ))}
        </ol>
      </Section>

      <CtaBanner
        id="solutions-cta-title"
        title="Have a requirement in mind?"
        body="Share a short description of your organization and the problem you are trying to solve."
        cta={{ label: "Discuss your requirements", href: "/contact?interest=solutions" }}
      />
    </>
  );
}
