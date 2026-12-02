/**
 * Central company configuration.
 *
 * Everything here is the single source of truth for names, brand mode,
 * navigation and launch gates. Items marked "launch gate" must be confirmed
 * by the founders before the site is made public (see README → Launch gates).
 */

export type BrandMode = "pegasus-systems" | "pegasus-labs";

/**
 * Launch gate: "pegasus-labs" may only be used after founder approval.
 * Pegasus Labs is a public-facing brand, never a separate legal entity.
 */
const brandMode: BrandMode = "pegasus-systems";

const brandNames: Record<BrandMode, string> = {
  "pegasus-systems": "Pegasus Systems",
  "pegasus-labs": "Pegasus Labs",
};

export const company = {
  brandMode,
  /** Public display name, driven by brand mode. */
  displayName: brandNames[brandMode],
  /** Short name used in running copy ("Pegasus brings together…"). */
  shortName: "Pegasus",
  /** Intended legal name. Launch gate: verify SEC registration status. */
  legalName: "Pegasus Systems Corp.",
  /**
   * Set to true only once SEC/BIR registration is verified. Until then the
   * footer and structured data use the display name instead of the legal name.
   */
  legalNameVerified: false,
  tagline: "Technology built with purpose.",
  description:
    "Pegasus builds business software for small and medium enterprises — content management, project management, HR, and accounting and CRM — and tailors each base application to the way a client works, including custom modules and on-site setup.",
  footerDescription:
    "Business software for small and medium enterprises, tailored to how each organization works. Built in the Philippines.",
  mission:
    "To empower businesses and communities through accessible, intelligent and scalable technology that simplifies operations and creates sustainable value.",
  vision:
    "To become a Philippine technology company recognized for building innovative, globally competitive software products.",
  values: [
    {
      title: "Innovation",
      body: "We look for better ways to solve real problems, not novelty for its own sake.",
    },
    {
      title: "Engineering excellence",
      body: "We care about sound architecture, careful testing and software that is maintainable over time.",
    },
    {
      title: "Ownership",
      body: "We take responsibility for what we build, from the first sketch to long-term upkeep.",
    },
    {
      title: "Integrity",
      body: "We are honest about what our products do today and what is still in development.",
    },
    {
      title: "Customer centricity",
      body: "We design around the people who will use our software every day.",
    },
    {
      title: "Adaptability",
      body: "We learn from feedback and adjust our plans as we understand problems more deeply.",
    },
  ],
  /**
   * Verified public contact email. Launch gate: leave null until a real,
   * monitored inbox is confirmed. Never invent an address.
   */
  publicEmail: null as string | null,
  /**
   * Approved social profiles only. Empty until real profiles exist —
   * the footer renders nothing for an empty list.
   */
  socialLinks: [] as { label: string; href: string }[],
} as const;

export const featureFlags = {
  /** Leadership section on /about. Requires consent and verified roles. */
  showLeadership: false,
  /** Optional /terms route. Not built until approved and needed. */
  showTerms: false,
} as const;

export type NavItem = {
  label: string;
  href: string;
  children?: { label: string; href: string; description: string }[];
};

export const mainNavigation: NavItem[] = [
  { label: "About", href: "/about" },
  {
    label: "Products",
    href: "/products",
    children: [
      { label: "Pegasus Olympus", href: "/products/olympus", description: "Content management system" },
      { label: "Pegasus Ares", href: "/products/ares", description: "Project management" },
      { label: "Pegasus Hephaestus", href: "/products/hephaestus", description: "HR information system" },
      { label: "Pegasus Hermes", href: "/products/hermes", description: "Accounting and CRM" },
      { label: "TaraPickle", href: "/products/tarapickle", description: "Our sports venture for the pickleball community" },
    ],
  },
  { label: "Solutions", href: "/solutions" },
  { label: "Contact", href: "/contact" },
];

export const primaryCta = { label: "Get in touch", href: "/contact" };
