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

export type ProductSlug = "tarapickle" | "hephaestus";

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
  /** Category shown as an eyebrow, e.g. "Sports technology". */
  category: string;
  href: string;
  inquiryHref: string;
  inquiryLabel: string;
  cardCta: string;
  /**
   * Product accent. TaraPickle keeps its existing product palette.
   * Hephaestus identity is not finalized — its accent is provisional.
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
    category: "Sports technology",
    href: "/products/tarapickle",
    inquiryHref: "/contact?interest=tarapickle",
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
        "TaraPickle is an independent product identity developed by Pegasus.",
        "Feature availability will be announced when it is confirmed.",
      ],
    },
  },
  hephaestus: {
    slug: "hephaestus",
    name: "Pegasus Hephaestus",
    tagline: "Simplifying people operations.",
    summary:
      "A Philippine-focused HR information system initiative designed to bring employee administration and HR workflows together.",
    status: "initiative",
    category: "Enterprise HR software",
    href: "/products/hephaestus",
    inquiryHref: "/contact?interest=hephaestus",
    inquiryLabel: "Inquire about Hephaestus",
    cardCta: "Discover Hephaestus",
    accent: { primary: "#92400E", secondary: "#F59E0B", deep: "#142B49", provisional: true },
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
};

export const productList: Product[] = [products.tarapickle, products.hephaestus];
