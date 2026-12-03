/**
 * Product portfolio configuration.
 *
 * Launch gate: product status must be verified with the founders before
 * publication. Do not add pricing, customer counts, app store links or
 * release dates unless they are confirmed facts.
 */

export type ProductStatus = "initiative" | "early-access" | "available";

export const productStatusLabels: Record<ProductStatus, string> = {
  initiative: "Product initiative",
  "early-access": "Early access",
  available: "Available",
};

export type ProductSlug = "tarapickle" | "olympus" | "ares" | "hephaestus" | "hermes";

export type Capability = { title: string; body: string };

export type AudienceSegment = {
  title: string;
  body: string;
  points: string[];
};

export type Product = {
  slug: ProductSlug;
  name: string;
  tagline: string;
  summary: string;
  status: ProductStatus;
  /** Category label, e.g. "Sports technology". */
  category: string;
  href: string;
  inquiryHref: string;
  /** Quote request link for the business applications; null for ventures. */
  quoteHref: string | null;
  inquiryLabel: string;
  cardCta: string;
  /**
   * Product accent. TaraPickle keeps its existing product palette.
   * The Pegasus business products (Olympus, Ares, Hephaestus, Hermes) have
   * no finalized identity yet — their accents are provisional.
   */
  accent: { primary: string; secondary: string; deep: string; provisional: boolean };
  page: {
    title: string;
    description: string;
    h1: string;
    intro: string;
    capabilitiesHeading: string;
    capabilitiesNote: string;
    capabilities: Capability[];
    audienceHeading: string;
    audiences: AudienceSegment[];
    notes: string[];
  };
};

export const products: Record<ProductSlug, Product> = {
  tarapickle: {
    slug: "tarapickle",
    name: "TaraPickle",
    tagline: "Play. Connect. Compete.",
    summary:
      "A platform designed to connect pickleball players, clubs, court operators and tournament organizers.",
    status: "initiative",
    category: "Sports venture",
    href: "/products/tarapickle",
    inquiryHref: "/contact?interest=tarapickle",
    quoteHref: null,
    inquiryLabel: "Inquire about TaraPickle",
    cardCta: "Discover TaraPickle",
    accent: { primary: "#0A7E45", secondary: "#00A3E0", deep: "#123126", provisional: false },
    page: {
      title: "TaraPickle — Pickleball community platform",
      description:
        "TaraPickle is a sports technology initiative from Pegasus designed to bring players, clubs, court operators and tournament organizers together in one platform.",
      h1: "Play. Connect. Compete.",
      intro:
        "TaraPickle is a sports technology initiative designed to bring the pickleball ecosystem together in one platform.",
      capabilitiesHeading: "Planned capabilities",
      capabilitiesNote:
        "These capabilities are planned and in development. They are not yet generally available, and scope may change as we learn from the community.",
      capabilities: [
        {
          title: "Player profiles and ratings",
          body: "Player profiles, match statistics and ELO-based skill ratings.",
        },
        {
          title: "Open play check-in and queues",
          body: "QR check-in for open play sessions, digital paddle stacking and fair rotation queues.",
        },
        {
          title: "Club membership",
          body: "Club membership and roster management for organizers.",
        },
        {
          title: "Tournaments",
          body: "Tournament registration and management, from sign-ups to brackets.",
        },
        {
          title: "Courts and rentals",
          body: "Court discovery, booking and equipment rentals.",
        },
        {
          title: "Operator analytics",
          body: "Utilization analytics and revenue management for court operators.",
        },
        {
          title: "Marketplace and payments",
          body: "A community marketplace and potential local payment options. Payment integrations are under evaluation; no payment partnerships are in place.",
        },
      ],
      audienceHeading: "Designed for everyone on the court",
      audiences: [
        {
          title: "Players",
          body: "Find games, track progress and join the local community.",
          points: [
            "Profiles, statistics and skill ratings",
            "Quick check-in at open play sessions",
            "Discover courts, clubs and tournaments",
          ],
        },
        {
          title: "Clubs and organizers",
          body: "Spend less time on spreadsheets and more time running great sessions.",
          points: [
            "Membership and roster management",
            "Digital queues for open play",
            "Tournament registration and brackets",
          ],
        },
        {
          title: "Court owners",
          body: "Understand how your courts are used and make bookings simpler.",
          points: [
            "Court listings and booking",
            "Equipment rentals",
            "Utilization and revenue insights",
          ],
        },
      ],
      notes: [
        "TaraPickle is a sports venture of Pegasus with its own independent product identity.",
        "Feature availability will be announced when it is confirmed.",
      ],
    },
  },
  olympus: {
    slug: "olympus",
    name: "Pegasus Olympus",
    tagline: "Content, managed with clarity.",
    summary:
      "A content management system initiative designed to help organizations create, organize and publish digital content.",
    status: "initiative",
    category: "Content management",
    href: "/products/olympus",
    inquiryHref: "/contact?interest=olympus",
    quoteHref: "/contact?interest=olympus&type=quote",
    inquiryLabel: "Inquire about Olympus",
    cardCta: "Discover Olympus",
    accent: { primary: "#4F46E5", secondary: "#C7D2FE", deep: "#211E4E", provisional: true },
    page: {
      title: "Pegasus Olympus — Content management system",
      description:
        "Pegasus Olympus is a content management system initiative designed to help organizations create, organize and publish digital content.",
      h1: "Publish with confidence.",
      intro:
        "Pegasus Olympus is a content management system initiative designed to help organizations create, organize and publish digital content from one place.",
      capabilitiesHeading: "Potential capability areas",
      capabilitiesNote:
        "Olympus is in development. These are capability areas under consideration, not a list of available features.",
      capabilities: [
        { title: "Structured content", body: "Content models that keep pages, articles and other content consistent." },
        { title: "Editorial workflow", body: "Drafts, reviews and approvals before anything goes live." },
        { title: "Media library", body: "A central place to organize images, documents and other files." },
        { title: "Roles and permissions", body: "Control over who can create, edit and publish." },
        { title: "Publishing and delivery", body: "Deliver content to websites and applications." },
      ],
      audienceHeading: "Built for the people behind the content",
      audiences: [
        {
          title: "Content teams",
          body: "Write, review and publish without waiting on a developer for every change.",
          points: ["Editorial workflow", "Consistent content structure"],
        },
        {
          title: "Developers",
          body: "Work with well-structured content instead of hard-coded pages.",
          points: ["Structured content models", "Content delivery for sites and apps"],
        },
        {
          title: "Growing organizations",
          body: "Keep content organized as the number of pages, people and channels grows.",
          points: ["Roles and permissions", "A shared media library"],
        },
      ],
      notes: ["Pegasus Olympus is a product initiative. It is not yet available for purchase or sign-up."],
    },
  },
  ares: {
    slug: "ares",
    name: "Pegasus Ares",
    tagline: "Keep every project moving.",
    summary:
      "A project management initiative designed to help teams plan work, track progress and deliver together.",
    status: "initiative",
    category: "Project management",
    href: "/products/ares",
    inquiryHref: "/contact?interest=ares",
    quoteHref: "/contact?interest=ares&type=quote",
    inquiryLabel: "Inquire about Ares",
    cardCta: "Discover Ares",
    accent: { primary: "#B91C1C", secondary: "#FECACA", deep: "#3F1518", provisional: true },
    page: {
      title: "Pegasus Ares — Project management",
      description:
        "Pegasus Ares is a project management initiative designed to help teams plan work, track progress and deliver together.",
      h1: "Plan the work. Track the progress.",
      intro:
        "Pegasus Ares is a project management initiative designed to help teams plan work, see progress at a glance and deliver together.",
      capabilitiesHeading: "Potential capability areas",
      capabilitiesNote:
        "Ares is in development. These are capability areas under consideration, not a list of available features.",
      capabilities: [
        { title: "Projects and tasks", body: "Break work into projects and tasks with owners and due dates." },
        { title: "Boards and timelines", body: "See work as a board or on a timeline, whichever fits the team." },
        { title: "Team workload", body: "Understand who is working on what, and where capacity is stretched." },
        { title: "Collaboration", body: "Comments and files kept with the work they relate to." },
        { title: "Progress reporting", body: "A clear view of status for teams and stakeholders." },
      ],
      audienceHeading: "Built for teams that deliver",
      audiences: [
        {
          title: "Project managers",
          body: "Plan, assign and follow up without chasing updates across chats and spreadsheets.",
          points: ["Projects, tasks and owners", "Timelines and status"],
        },
        {
          title: "Teams",
          body: "Know what to work on next and where everything stands.",
          points: ["Boards for day-to-day work", "Comments and files in context"],
        },
        {
          title: "Leadership",
          body: "See progress across projects without asking for a separate report.",
          points: ["Progress reporting", "Workload visibility"],
        },
      ],
      notes: ["Pegasus Ares is a product initiative. It is not yet available for purchase or sign-up."],
    },
  },
  hephaestus: {
    slug: "hephaestus",
    name: "Pegasus Hephaestus",
    tagline: "Simplifying people operations.",
    summary:
      "A Philippine-focused HR information system initiative designed to bring employee administration and HR workflows together.",
    status: "initiative",
    category: "HR information system",
    href: "/products/hephaestus",
    inquiryHref: "/contact?interest=hephaestus",
    quoteHref: "/contact?interest=hephaestus&type=quote",
    inquiryLabel: "Inquire about Hephaestus",
    cardCta: "Discover Hephaestus",
    accent: { primary: "#2563EB", secondary: "#93C5FD", deep: "#142B49", provisional: true },
    page: {
      title: "Pegasus Hephaestus — HRIS for Philippine organizations",
      description:
        "Pegasus Hephaestus is a Philippine-focused HRIS initiative designed to help organizations centralize employee information and streamline everyday HR administration.",
      h1: "People operations, made simpler.",
      intro:
        "Pegasus Hephaestus is a Philippine-focused HRIS initiative designed to help organizations centralize employee information and streamline everyday HR administration.",
      capabilitiesHeading: "Potential capability areas",
      capabilitiesNote:
        "Hephaestus is in development. These are capability areas under consideration, not a list of available features. Statutory compliance and government integrations will only be described once they have been tested and validated.",
      capabilities: [
        {
          title: "Employee records",
          body: "A central, organized record of employee information.",
        },
        {
          title: "Attendance",
          body: "Attendance tracking designed around everyday HR administration.",
        },
        {
          title: "Leave administration",
          body: "Leave requests, approvals and balances in one place.",
        },
        {
          title: "Payroll-related workflows",
          body: "Workflows that help prepare payroll-related information.",
        },
        {
          title: "HR reporting",
          body: "Reports that give HR teams a clearer view of their organization.",
        },
      ],
      audienceHeading: "Built for growing organizations",
      audiences: [
        {
          title: "SMEs",
          body: "Replace scattered spreadsheets with a single place for people information.",
          points: ["Centralized employee records", "Simpler everyday administration"],
        },
        {
          title: "HR teams",
          body: "Spend less time on repetitive administration and more on people.",
          points: ["Leave and attendance workflows", "Consistent HR reporting"],
        },
        {
          title: "Growing organizations",
          body: "Put structure in place early so HR processes can scale with the team.",
          points: ["Designed for the Philippine context", "Room to grow with your organization"],
        },
      ],
      notes: [
        "Pegasus Hephaestus is a product initiative. It is not yet available for purchase or sign-up.",
      ],
    },
  },
  hermes: {
    slug: "hermes",
    name: "Pegasus Hermes",
    tagline: "Finances and customers, connected.",
    summary:
      "An accounting and CRM initiative designed to bring customer relationships and everyday financial records together.",
    status: "initiative",
    category: "Accounting and CRM",
    href: "/products/hermes",
    inquiryHref: "/contact?interest=hermes",
    quoteHref: "/contact?interest=hermes&type=quote",
    inquiryLabel: "Inquire about Hermes",
    cardCta: "Discover Hermes",
    accent: { primary: "#0F766E", secondary: "#99F6E4", deep: "#0E3433", provisional: true },
    page: {
      title: "Pegasus Hermes — Accounting and CRM",
      description:
        "Pegasus Hermes is an accounting and CRM initiative designed to bring customer relationships and everyday financial records together.",
      h1: "Customers and finances, in one place.",
      intro:
        "Pegasus Hermes is an accounting and customer relationship management initiative designed to connect the people you sell to with the records that follow.",
      capabilitiesHeading: "Potential capability areas",
      capabilitiesNote:
        "Hermes is in development. These are capability areas under consideration, not a list of available features. Tax and statutory compliance will only be described once tested and validated.",
      capabilities: [
        { title: "Contacts and accounts", body: "A shared record of customers, companies and their history." },
        { title: "Sales pipeline", body: "Track opportunities from first conversation to closed deal." },
        { title: "Quotes and invoices", body: "Prepare quotes and invoices from the same customer record." },
        { title: "Bookkeeping workflows", body: "Workflows that help keep everyday financial records organized." },
        { title: "Reporting", body: "Sales and financial reports that show how the business is doing." },
      ],
      audienceHeading: "Built for growing businesses",
      audiences: [
        {
          title: "Business owners",
          body: "See customers, sales and finances together instead of in separate tools.",
          points: ["One customer record", "Clear reporting"],
        },
        {
          title: "Sales teams",
          body: "Keep track of every opportunity and every follow-up.",
          points: ["Contacts and accounts", "Sales pipeline"],
        },
        {
          title: "Finance teams",
          body: "Start from the customer record when it is time to quote and invoice.",
          points: ["Quotes and invoices", "Bookkeeping workflows"],
        },
      ],
      notes: ["Pegasus Hermes is a product initiative. It is not yet available for purchase or sign-up."],
    },
  },
};

/**
 * Pegasus's core focus: base applications for SMEs, tailored per client.
 * TaraPickle is a separate sports venture and is always listed after them.
 */
export const businessProducts: Product[] = [products.olympus, products.ares, products.hephaestus, products.hermes];

export const ventures: Product[] = [products.tarapickle];

export const productList: Product[] = [...businessProducts, ...ventures];
