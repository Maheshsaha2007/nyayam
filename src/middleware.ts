import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const PROTECTED_PREFIXES = [
  "/profile",
  "/book",
  "/call",
  "/lawyer-dashboard",
];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isProtected = PROTECTED_PREFIXES.some((prefix) =>
    pathname.startsWith(prefix)
  );

  if (!isProtected) {
    return NextResponse.next();
  }

  const token = request.cookies.get("nyayam_session")?.value;
  if (!token) {
    const host = request.headers.get("host") || request.nextUrl.host;
    const proto = request.nextUrl.protocol || "http:";
    const loginUrl = new URL("/login", `${proto}//${host}`);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/profile/:path*",
    "/book/:path*",
    "/call/:path*",
    "/lawyer-dashboard/:path*",
  ],
};
