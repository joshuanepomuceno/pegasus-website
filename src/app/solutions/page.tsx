import { engagementAreas, engagementProcess } from "@/content/capabilities";
import { pageMetadata } from "@/lib/metadata";
import { PageHeader } from "@/components/ui/page-header";
import { Section, SectionHeading } from "@/components/ui/section";
import { ButtonLink } from "@/components/ui/button-link";
import { FeatureGrid } from "@/components/sections/feature-grid";
import { Route } from "@/components/sections/route";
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
        title="Practical technology for evolving organizations."
        lead="Our base applications cover the essentials. We then tailor them, build custom modules and set them up on-site where needed, so the software fits the way your organization works."
      >
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/contact?interest=solutions&type=quote" variant="light" arrow>
            Request a quote
          </ButtonLink>
          <ButtonLink href="/contact?interest=solutions" variant="outline-light">
            Discuss your requirements
          </ButtonLink>
        </div>
      </PageHeader>

      <Section labelledBy="areas-title">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeading
              id="areas-title"
              title="Where we can help."
              lead="Engagements are considered case by case, subject to fit and capacity."
            />
          </div>
          <div className="lg:col-span-8">
            <FeatureGrid items={engagementAreas.map((a) => ({ ...a, icon: capabilityIcons[a.key] }))} />
          </div>
        </div>
      </Section>

      <Section tone="surface" labelledBy="process-title">
        <SectionHeading
          id="process-title"
          layout="split"
          title="Discovery comes before any proposal."
          lead="We start by understanding the problem. There is no commitment until both sides agree on scope."
        />
        <div className="mt-14">
          <Route steps={engagementProcess} />
        </div>
      </Section>

      <CtaBanner
        id="solutions-cta-title"
        title="Have a requirement in mind?"
        body="Share a short description of your organization and the problem you are trying to solve."
        cta={{ label: "Request a quote", href: "/contact?interest=solutions&type=quote" }}
        secondary={{ label: "Discuss your requirements", href: "/contact?interest=solutions" }}
      />
    </>
  );
}
