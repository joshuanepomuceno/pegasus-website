/**
 * Capabilities, approach and engagement copy.
 *
 * These describe INTENDED capabilities and a PROPOSED engineering philosophy —
 * not verified delivery history, certifications or promised outcomes.
 * Launch gate: service offerings must be approved by the founders and checked
 * against existing employment/IP obligations before publication.
 */

export const capabilities = [
  {
    key: "product",
    title: "Product engineering",
    body: "Designing and building software products, from early concept to maintained release.",
  },
  {
    key: "automation",
    title: "Enterprise automation",
    body: "Simplifying workflows and operational processes that rely on manual, repetitive steps.",
  },
  {
    key: "integration",
    title: "Systems integration",
    body: "Connecting applications and data responsibly, with attention to security and privacy.",
  },
  {
    key: "ai",
    title: "AI-assisted engineering",
    body: "Using AI tools alongside human review and testing — never in place of them.",
  },
] as const;

/** How a Pegasus base application becomes the right fit for a client. */
export const approachSteps = [
  { title: "Discover", body: "Understand how your organization works today: your processes, people and pain points." },
  { title: "Configure", body: "Set up the base application around your structure, roles and data." },
  { title: "Tailor", body: "Adapt workflows, fields, reports and integrations to the needs the base does not cover." },
  { title: "Evolve", body: "Keep improving the fit as your organization and requirements grow." },
] as const;

/** What tailoring can cover, shown on each business product page. */
export const tailoringAreas = [
  { title: "Your workflows", body: "Approval steps, statuses and rules shaped around how your team already works." },
  { title: "Your data", body: "Fields, records and reports that reflect the information your organization tracks." },
  { title: "Your systems", body: "Connections to the tools you already rely on, where it makes sense." },
] as const;

export const engagementAreas = [
  {
    key: "product",
    title: "Tailored Pegasus applications",
    body: "Starting from a Pegasus base application and fitting it to your workflows, data and reporting needs.",
  },
  {
    key: "automation",
    title: "Workflow automation",
    body: "Reducing manual, repetitive steps in operational processes so teams can focus on higher-value work.",
  },
  {
    key: "integration",
    title: "Application integration",
    body: "Connecting the systems an organization already relies on so information moves where it is needed.",
  },
  {
    key: "implementation",
    title: "Implementation support",
    body: "Helping organizations plan, configure and adopt software in a way that fits how they work.",
  },
] as const;

export const engagementProcess = [
  { title: "Inquiry", body: "You tell us about your organization, the problem and any constraints." },
  { title: "Scoping", body: "We ask questions to understand requirements, users and success criteria." },
  { title: "Proposal", body: "If there is a good fit, we outline an approach, scope and next steps." },
  { title: "Implementation", body: "We build, test and review in iterations, with regular check-ins." },
  { title: "Handover", body: "We document the work and agree how it will be supported going forward." },
] as const;

export const engineeringPrinciples = [
  {
    title: "People first",
    body: "Software should fit the way people actually work and play — we design with users, not just for them.",
  },
  {
    title: "Human-reviewed AI",
    body: "We use AI tools to move faster, with every change reviewed and tested by engineers.",
  },
  {
    title: "Privacy and security by design",
    body: "We collect only what is needed and treat personal data with care from the first design decision.",
  },
  {
    title: "Honest progress",
    body: "We are clear about what exists today and what is still being built.",
  },
] as const;
