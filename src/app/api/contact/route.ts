import { NextResponse, after, type NextRequest } from "next/server";
import { getContactConfig, handleContactSubmission } from "@/lib/contact";
import { getRateLimiter } from "@/lib/rate-limit";
import { getInquiryStore } from "@/lib/inquiries";
import { recordSalesEvent } from "@/lib/sales-stats";
import { listReps } from "@/lib/sales-repo";
import { SALES_COOKIE, getSalesSecret, readSession, repFullName, viaLabels } from "@/lib/sales";

const MAX_BODY_BYTES = 16 * 1024;

function clientIdentifier(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
}

export async function POST(request: NextRequest) {
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) {
    return NextResponse.json({ ok: false, error: "Unsupported content type." }, { status: 415 });
  }

  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) {
    return NextResponse.json({ ok: false, error: "Request too large." }, { status: 413 });
  }

  let payload: unknown;
  try {
    payload = JSON.parse(raw);
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  // Rep attribution comes only from the signed cookie set by /r/<token>.
  const cookie = request.cookies.get(SALES_COOKIE)?.value;
  const session = cookie ? readSession(cookie, getSalesSecret(), (await listReps()).reps) : null;

  const result = await handleContactSubmission(payload, {
    config: getContactConfig(),
    clientId: clientIdentifier(request),
    rateLimit: getRateLimiter(),
    store: getInquiryStore(),
    attribution: session
      ? {
          repId: session.rep.id,
          repName: repFullName(session.rep),
          notifyEmail: session.rep.notifyEmail,
          viaLabel: viaLabels[session.via],
        }
      : null,
  });

  if (session && result.delivered) {
    const repId = session.rep.id;
    after(() => recordSalesEvent(repId, "inquiry"));
  }

  return NextResponse.json(result.body, {
    status: result.status,
    headers: { "Cache-Control": "no-store", ...result.headers },
  });
}
