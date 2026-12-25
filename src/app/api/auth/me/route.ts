import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";
import { sanitizeForClient } from "@/lib/config/server-env";
import { readIndexedDb } from "@/lib/db";
import { withObservability } from "@/lib/http/route-handler";

export const GET = withObservability(
  { route: "/api/auth/me", timeoutMs: 3000 },
  async () => {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ user: null });
    }

    const indexed = readIndexedDb();
    const user = indexed.usersById.get(session.userId);
    if (!user) {
      return NextResponse.json({ user: null });
    }

    return NextResponse.json({
      user: sanitizeForClient(user as unknown as Record<string, unknown>),
    });
  }
);
