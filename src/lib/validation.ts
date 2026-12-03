import { z } from "zod";

/** Shared by the contact form (client) and the API route (server). */

export const interestOptions = [
  { value: "olympus", label: "Pegasus Olympus (CMS)" },
  { value: "ares", label: "Pegasus Ares (project management)" },
  { value: "hephaestus", label: "Pegasus Hephaestus (HR)" },
  { value: "hermes", label: "Pegasus Hermes (accounting and CRM)" },
  { value: "partnership", label: "Partnership" },
  { value: "solutions", label: "Tailoring for my organization" },
  { value: "tarapickle", label: "TaraPickle (sports venture)" },
  { value: "general", label: "General inquiry" },
] as const;

export type Interest = (typeof interestOptions)[number]["value"];

export const requestTypeOptions = [
  { value: "quote", label: "Request a quote" },
  { value: "inquiry", label: "Ask a question" },
] as const;

export type RequestType = (typeof requestTypeOptions)[number]["value"];

export const orgSizeOptions = [
  { value: "1-10", label: "1–10 people" },
  { value: "11-50", label: "11–50 people" },
  { value: "51-200", label: "51–200 people" },
  { value: "201+", label: "More than 200 people" },
] as const;

export type OrgSize = (typeof orgSizeOptions)[number]["value"];

const interestValues = interestOptions.map((o) => o.value) as [Interest, ...Interest[]];

export const LIMITS = {
  name: 100,
  email: 254,
  organization: 150,
  messageMin: 20,
  message: 4000,
} as const;

/** Returns the request type if the query value is a known option, else undefined. */
export function parseRequestTypeParam(value: unknown): RequestType | undefined {
  if (typeof value !== "string") return undefined;
  const normalized = value.trim().toLowerCase();
  return requestTypeOptions.some((o) => o.value === normalized) ? (normalized as RequestType) : undefined;
}

/** Returns the interest if the query value is a known option, else undefined. */
export function parseInterestParam(value: unknown): Interest | undefined {
  if (typeof value !== "string") return undefined;
  const normalized = value.trim().toLowerCase();
  return (interestValues as readonly string[]).includes(normalized)
    ? (normalized as Interest)
    : undefined;
}

const requestTypeValues = requestTypeOptions.map((o) => o.value) as [RequestType, ...RequestType[]];
const orgSizeValues = orgSizeOptions.map((o) => o.value) as [OrgSize, ...OrgSize[]];

export const contactSchema = z.object({
  requestType: z.enum(requestTypeValues, { error: "Please choose whether you need a quote or have a question." }),
  name: z
    .string({ error: "Please enter your name." })
    .trim()
    .min(1, { error: "Please enter your name." })
    .max(LIMITS.name, { error: `Name must be ${LIMITS.name} characters or fewer.` }),
  email: z
    .string({ error: "Please enter your work email." })
    .trim()
    .min(1, { error: "Please enter your work email." })
    .max(LIMITS.email, { error: "Email address is too long." })
    .pipe(z.email({ error: "Please enter a valid email address." })),
  organization: z
    .string()
    .trim()
    .max(LIMITS.organization, {
      error: `Organization must be ${LIMITS.organization} characters or fewer.`,
    })
    .optional()
    .default(""),
  orgSize: z
    .union([z.enum(orgSizeValues, { error: "Please choose an organization size from the list." }), z.literal("")])
    .optional()
    .default(""),
  interest: z.enum(interestValues, { error: "Please choose what your inquiry is about." }),
  message: z
    .string({ error: "Please enter a message." })
    .trim()
    .min(LIMITS.messageMin, {
      error: `Please tell us a little more (at least ${LIMITS.messageMin} characters).`,
    })
    .max(LIMITS.message, { error: `Message must be ${LIMITS.message} characters or fewer.` }),
  privacyAcknowledged: z.literal(true, {
    error: "Please acknowledge the privacy notice to continue.",
  }),
  /** Honeypot. Real users never see or fill this field. */
  website: z.string().max(0).optional().default(""),
});

export type ContactInput = z.input<typeof contactSchema>;
export type ContactData = z.output<typeof contactSchema>;
export type ContactField = Exclude<keyof ContactData, "website">;
export type FieldErrors = Partial<Record<ContactField, string>>;

export function toFieldErrors(error: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path[0];
    if (typeof key === "string" && key !== "website" && !(key in out)) {
      out[key as ContactField] = issue.message;
    }
  }
  return out;
}
