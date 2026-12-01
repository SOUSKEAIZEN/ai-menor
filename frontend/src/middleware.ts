import { NextRequest, NextResponse } from "next/server";

// ---------------------------------------------------------------------------
// Route normalization & query-parameter sanitization middleware.
// Note: Session cookie (`ai_menor_session`) is issued by the backend origin
// (e.g. Render), so cross-origin edge middleware on Vercel cannot inspect it.
// Authentication & role enforcement are handled by PortalGuard + backend API.
// ---------------------------------------------------------------------------

const PROTECTED_PREFIXES = ["/student", "/mentor", "/admin"];

const ALLOWED_QUERY_PARAMS = new Set([
  "tab",
  "page",
  "conversationId",
  "mode",
]);

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Normalize bare portal roots to their dashboard
  if (pathname === "/student") {
    return NextResponse.redirect(new URL("/student/dashboard", request.url));
  }
  if (pathname === "/mentor") {
    return NextResponse.redirect(new URL("/mentor/dashboard", request.url));
  }
  if (pathname === "/admin") {
    return NextResponse.redirect(new URL("/admin/dashboard", request.url));
  }

  // Strip any unexpected query-string parameters on portal routes
  if (PROTECTED_PREFIXES.some((p) => pathname.startsWith(p))) {
    const url = request.nextUrl.clone();
    let changed = false;
    for (const key of [...url.searchParams.keys()]) {
      if (!ALLOWED_QUERY_PARAMS.has(key)) {
        url.searchParams.delete(key);
        changed = true;
      }
    }
    if (changed) {
      return NextResponse.redirect(url);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|woff2?|ttf|eot|css|js)).*)",
  ],
};
