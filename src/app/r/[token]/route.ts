import { NextResponse, after, type NextRequest } from "next/server";
import { SALES_COOKIE, SESSION_SECONDS, createSessionValue, findRepByLinkToken, getSalesSecret } from "@/lib/sales";
import { parseVia } from "@/lib/sales-tokens";
import { recordSalesEvent, scanEvent } from "@/lib/sales-stats";
import { listReps } from "@/lib/sales-repo";

/**
 * The address held by a rep's QR code / NFC tag. Verifies the token, starts a
 * 24-hour signed session for that rep and sends the visitor to /connect, so
 * the token does not stay in the address bar or browser history.
 */
export async function GET(request: NextRequest, ctx: RouteContext<"/r/[token]">) {
  const { token } = await ctx.params;
  const secret = getSalesSecret();
  const rep = secret ? findRepByLinkToken(token, secret, (await listReps()).reps) : null;

  const response = NextResponse.redirect(new URL("/connect", request.url), 303);
  response.headers.set("Cache-Control", "no-store");
  response.headers.set("X-Robots-Tag", "noindex, nofollow");

  if (!rep || !secret) {
    // Clear any earlier attribution so the visitor isn't shown a different rep.
    response.cookies.delete(SALES_COOKIE);
    return response;
  }

  const via = parseVia(request.nextUrl.searchParams.get("via"));
  after(() => recordSalesEvent(rep.id, scanEvent(via)));
  response.cookies.set(SALES_COOKIE, createSessionValue(rep, via, secret), {
    httpOnly: true,
    secure: request.nextUrl.protocol === "https:",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_SECONDS,
  });
  return response;
}
