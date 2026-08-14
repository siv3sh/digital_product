import { NextFetchEvent, NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import {
  RATE_LIMITED_MESSAGE,
  clientIp,
  limiterNameForPath,
  rateLimit,
} from "@/lib/rate-limit";
import { isPublicPath } from "@/lib/urls";

export async function middleware(request: NextRequest, event: NextFetchEvent) {
  const { pathname } = request.nextUrl;
  const limiterName = limiterNameForPath(pathname);

  if (request.method === "POST" && limiterName) {
    const result = await rateLimit(clientIp(request), limiterName);
    if (result.pending) event.waitUntil(result.pending);
    if (!result.ok) {
      return NextResponse.json(
        {
          error: RATE_LIMITED_MESSAGE,
          retryAfter: result.retryAfterSec,
        },
        {
          status: 429,
          headers: { "Retry-After": String(result.retryAfterSec) },
        }
      );
    }
  }

  if (isPublicPath(pathname)) {
    return NextResponse.next();
  }

  const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET });

  if (!token?.id && pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!token?.id && !pathname.startsWith("/api/")) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
