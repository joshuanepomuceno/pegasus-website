import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_REALM, getAdminPassword, isAdminAuthorized } from "@/lib/admin-auth";

/**
 * Password-protects /admin with HTTP Basic authentication, so the browser
 * shows its own sign-in prompt. Pages re-check the password themselves too.
 */
export function proxy(request: NextRequest) {
  const password = getAdminPassword();
  if (!password) {
    // Admin pages are switched off until ADMIN_PASSWORD (or SALES_ADMIN_PASSWORD) is set.
    return new NextResponse("Not found", { status: 404, headers: { "X-Robots-Tag": "noindex, nofollow" } });
  }
  if (!isAdminAuthorized(request.headers.get("authorization"), password)) {
    return new NextResponse("Sign-in required.", {
      status: 401,
      headers: {
        "WWW-Authenticate": `Basic realm="${ADMIN_REALM}", charset="UTF-8"`,
        "Cache-Control": "no-store",
        "X-Robots-Tag": "noindex, nofollow",
      },
    });
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
