import { after, type NextRequest } from "next/server";
import { company } from "@/content/company";
import { SALES_COOKIE, getSalesSecret, readSession } from "@/lib/sales";
import { getSiteUrl } from "@/lib/site";
import { recordSalesEvent } from "@/lib/sales-stats";
import { getPhotoFrom, listReps } from "@/lib/sales-repo";
import { getRedis } from "@/lib/redis";
import type { SalesRep } from "@/lib/sales";
import { buildVCard, vcardFileName, type VCardPhoto } from "@/lib/vcard";

const MAX_PHOTO_BYTES = 256 * 1024;

/** Loads the rep's photo (uploaded to Redis, or a file in /public) for the vCard. Best effort. */
async function loadPhoto(rep: SalesRep, origin: string): Promise<VCardPhoto | null> {
  if (rep.photoVersion) {
    try {
      const client = await getRedis();
      const photo = client ? await getPhotoFrom(client, rep.id) : null;
      return photo ? { base64: photo.bytes.toString("base64"), type: photo.type === "image/png" ? "PNG" : "JPEG" } : null;
    } catch {
      return null;
    }
  }
  const path = rep.photo;
  if (!path) return null;
  try {
    const res = await fetch(new URL(path, origin), { cache: "force-cache", signal: AbortSignal.timeout(3000) });
    if (!res.ok) return null;
    const bytes = await res.arrayBuffer();
    if (bytes.byteLength > MAX_PHOTO_BYTES) return null;
    return { base64: Buffer.from(bytes).toString("base64"), type: /\.png$/i.test(path) ? "PNG" : "JPEG" };
  } catch {
    return null;
  }
}

/** Downloads the current rep's contact card. Only available during a tap/scan session. */
export async function GET(request: NextRequest) {
  const session = readSession(request.cookies.get(SALES_COOKIE)?.value, getSalesSecret(), (await listReps()).reps);
  if (!session) {
    return new Response("This contact card is only available from a Pegasus sales rep's link.", {
      status: 404,
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
    });
  }

  const { rep } = session;
  after(() => recordSalesEvent(rep.id, "vcard"));
  const vcard = buildVCard(rep, {
    organization: company.displayName,
    website: getSiteUrl(),
    photo: await loadPhoto(rep, request.nextUrl.origin),
  });

  return new Response(vcard, {
    headers: {
      "Content-Type": "text/vcard; charset=utf-8",
      "Content-Disposition": `attachment; filename="${vcardFileName(rep)}"`,
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
