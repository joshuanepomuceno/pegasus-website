import type { SalesRep } from "@/content/sales-reps";

/** Escapes a vCard 3.0 text value (RFC 2426 §5). */
export function escapeVCard(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/([,;])/g, "\\$1");
}

/** Folds a content line to at most 75 characters (continuation lines start with a space). */
export function foldLine(line: string): string {
  if (line.length <= 75) return line;
  const chunks = [line.slice(0, 75)];
  for (let i = 75; i < line.length; i += 74) chunks.push(` ${line.slice(i, i + 74)}`);
  return chunks.join("\r\n");
}

function telUri(phone: string): string {
  return phone.replace(/[^+0-9]/g, "");
}

export type VCardPhoto = { base64: string; type: "JPEG" | "PNG" };

/** Builds a vCard 3.0 (the version iOS and Android both import reliably). */
export function buildVCard(
  rep: SalesRep,
  options: { organization: string; website: string; photo?: VCardPhoto | null },
): string {
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${escapeVCard(rep.lastName)};${escapeVCard(rep.firstName)};;;`,
    `FN:${escapeVCard(`${rep.firstName} ${rep.lastName}`)}`,
    `ORG:${escapeVCard(options.organization)}`,
    `TITLE:${escapeVCard(rep.title)}`,
    rep.workPhone ? `TEL;TYPE=WORK,VOICE:${telUri(rep.workPhone)}` : null,
    rep.mobilePhone ? `TEL;TYPE=CELL,VOICE:${telUri(rep.mobilePhone)}` : null,
    `EMAIL;TYPE=INTERNET,WORK:${rep.workEmail}`,
    `URL:${options.website}`,
    rep.note ? `NOTE:${escapeVCard(rep.note)}` : null,
    options.photo ? `PHOTO;ENCODING=b;TYPE=${options.photo.type}:${options.photo.base64}` : null,
    "END:VCARD",
  ];
  return `${lines.filter((l): l is string => l !== null).map(foldLine).join("\r\n")}\r\n`;
}

export function vcardFileName(rep: SalesRep): string {
  return `${rep.firstName}-${rep.lastName}`.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + ".vcf";
}
