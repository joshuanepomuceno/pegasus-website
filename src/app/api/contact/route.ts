import { NextResponse, type NextRequest } from "next/server";
import { getContactConfig, handleContactSubmission } from "@/lib/contact";
import { getRateLimiter } from "@/lib/rate-limit";
import { getInquiryStore } from "@/lib/inquiries";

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

  const result = await handleContactSubmission(payload, {
    config: getContactConfig(),
    clientId: clientIdentifier(request),
    rateLimit: getRateLimiter(),
    store: getInquiryStore(),
  });

  return NextResponse.json(result.body, {
    status: result.status,
    headers: { "Cache-Control": "no-store", ...result.headers },
  });
}
