import { NextResponse } from "next/server";
import { getClearSessionCookieConfig } from "@/lib/auth";
import { withObservability } from "@/lib/http/route-handler";

export const POST = withObservability(
  { route: "/api/auth/logout", timeoutMs: 3000 },
  async (req: Request) => {
    const response = NextResponse.json({ ok: true });
    response.cookies.set(getClearSessionCookieConfig(req));
    return response;
  }
);
