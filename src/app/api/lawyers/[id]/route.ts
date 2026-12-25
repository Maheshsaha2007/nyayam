import { NextResponse } from "next/server";
import { cacheGetOrLoad } from "@/lib/cache";
import { sanitizeForClient } from "@/lib/config/server-env";
import { readIndexedDb } from "@/lib/db";
import { compressedJsonResponse } from "@/lib/http/compression";
import { withObservability } from "@/lib/http/route-handler";
import { RATE_LIMITS } from "@/lib/rate-limit";
import { assertValidSlug } from "@/lib/security/sql-guard";

export const GET = withObservability(
  { route: "/api/lawyers/[id]", timeoutMs: 5000, rateLimit: RATE_LIMITS.api },
  async (req: Request, context: { params: Promise<{ id: string }> }) => {
    const { id } = await context.params;

    try {
      assertValidSlug(id);
    } catch {
      return NextResponse.json({ error: "Invalid advocate ID." }, { status: 400 });
    }

    const { value, cached } = await cacheGetOrLoad(
      `lawyers:byId:${id}`,
      60,
      async () => {
        const indexed = readIndexedDb();
        const lawyer = indexed.lawyersById.get(id);
        if (!lawyer) return null;
        return {
          ...sanitizeForClient(lawyer as unknown as Record<string, unknown>),
          photoUrl: lawyer.photoUrl || `/images/advocates/${lawyer.id}.webp`,
        };
      }
    );

    if (!value) {
      return NextResponse.json({ error: "Advocate not found." }, { status: 404 });
    }

    return compressedJsonResponse(
      req,
      { lawyer: value },
      {
        status: 200,
        headers: {
          "X-Cache": cached ? "HIT" : "MISS",
          "Cache-Control": "public, max-age=30, stale-while-revalidate=60",
        },
      }
    );
  }
);
