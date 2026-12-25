import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifyEdgeSessionToken } from "@/lib/edge-session";

const AUTH_REQUIRED_PREFIXES = ["/profile", "/book", "/call"];
const LAWYER_ONLY_PREFIXES = ["/lawyer-dashboard"];
const ADMIN_ONLY_PREFIXES = ["/admin"];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const needsAdmin = ADMIN_ONLY_PREFIXES.some((p) => pathname.startsWith(p));
  const needsLawyer = LAWYER_ONLY_PREFIXES.some((p) => pathname.startsWith(p));
  const needsAuth =
    needsAdmin ||
    needsLawyer ||
    AUTH_REQUIRED_PREFIXES.some((p) => pathname.startsWith(p));

  const requestId = request.headers.get("x-request-id") || crypto.randomUUID();

  if (!needsAuth) {
    const res = NextResponse.next();
    res.headers.set("x-request-id", requestId);
    return res;
  }

  const token = request.cookies.get("nyayam_session")?.value;
  const session = await verifyEdgeSessionToken(token, process.env.SESSION_SECRET);

  if (!session) {
    const host = request.headers.get("host") || request.nextUrl.host;
    const proto =
      request.headers.get("x-forwarded-proto") ||
      request.nextUrl.protocol.replace(":", "") ||
      "http";
    const loginUrl = new URL("/login", `${proto}://${host}`);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (needsAdmin && session.role !== "admin") {
    return new NextResponse("Forbidden: Administrator role required.", { status: 403 });
  }

  if (needsLawyer && session.role !== "lawyer" && session.role !== "admin") {
    const host = request.headers.get("host") || request.nextUrl.host;
    const proto =
      request.headers.get("x-forwarded-proto") ||
      request.nextUrl.protocol.replace(":", "") ||
      "http";
    const loginUrl = new URL("/login", `${proto}://${host}`);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  const response = NextResponse.next();
  response.headers.set("x-request-id", requestId);
  return response;
}

export const config = {
  matcher: [
    "/profile/:path*",
    "/book/:path*",
    "/call/:path*",
    "/lawyer-dashboard/:path*",
    "/admin/:path*",
    "/api/:path*",
  ],
};
