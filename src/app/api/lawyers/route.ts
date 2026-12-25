import { NextResponse } from "next/server";
import { cacheGetOrLoad } from "@/lib/cache";
import { sanitizeForClient } from "@/lib/config/server-env";
import { paginateArray, readIndexedDb } from "@/lib/db";
import { compressedJsonResponse } from "@/lib/http/compression";
import { withObservability } from "@/lib/http/route-handler";
import { RATE_LIMITS } from "@/lib/rate-limit";
import {
  assertValidSlug,
  containsSuspiciousSqlSyntax,
  sanitizeSearchQuery,
} from "@/lib/security/sql-guard";
import type { Lawyer, PracticeAreaSlug } from "@/lib/types";

function enrichPublicLawyer(lawyer: Lawyer) {
  const safe = sanitizeForClient(lawyer as unknown as Record<string, unknown>);
  return {
    ...safe,
    photoUrl: lawyer.photoUrl || `/images/advocates/${lawyer.id}.webp`,
  };
}

export const GET = withObservability(
  { route: "/api/lawyers", timeoutMs: 5000, rateLimit: RATE_LIMITS.api },
  async (req: Request) => {
    const { searchParams } = new URL(req.url);
    const rawCategory = searchParams.get("category");
    const rawSearch = searchParams.get("search") || "";
    const rawLanguage = searchParams.get("language") || "";
    const rawPage = searchParams.get("page") || "1";
    const rawLimit = searchParams.get("limit") || "10";

    if (
      containsSuspiciousSqlSyntax(rawSearch) ||
      containsSuspiciousSqlSyntax(rawLanguage)
    ) {
      return NextResponse.json(
        { error: "Invalid search query characters." },
        { status: 400 }
      );
    }

    let category: PracticeAreaSlug | null = null;
    if (rawCategory) {
      try {
        category = assertValidSlug(rawCategory) as PracticeAreaSlug;
      } catch {
        return NextResponse.json(
          { error: "Invalid practice area filter." },
          { status: 400 }
        );
      }
    }

    const search = sanitizeSearchQuery(rawSearch).toLowerCase();
    const language = sanitizeSearchQuery(rawLanguage, 40).toLowerCase();

    const cacheKey = `lawyers:list:c=${category || "*"}:l=${language || "*"}:q=${search || "*"}:p=${rawPage}:lim=${rawLimit}`;

    const { value, cached } = await cacheGetOrLoad(cacheKey, 60, async () => {
      const indexed = readIndexedDb();
      let filtered = indexed.raw.lawyers;

      if (category) {
        filtered = filtered.filter((l) => l.practiceAreas.includes(category));
      }

      if (language) {
        filtered = filtered.filter((l) =>
          l.languages.some((lang) => lang.toLowerCase() === language)
        );
      }

      if (search) {
        filtered = filtered.filter(
          (l) =>
            l.name.toLowerCase().includes(search) ||
            l.city.toLowerCase().includes(search) ||
            l.barCouncilId.toLowerCase().includes(search) ||
            l.courtAffiliation.toLowerCase().includes(search)
        );
      }

      const { items, pagination } = paginateArray(
        filtered,
        rawPage,
        rawLimit,
        10,
        50
      );

      return {
        lawyers: items.map(enrichPublicLawyer),
        pagination,
      };
    });

    return compressedJsonResponse(req, value, {
      status: 200,
      headers: {
        "X-Cache": cached ? "HIT" : "MISS",
        "Cache-Control": "public, max-age=30, stale-while-revalidate=60",
      },
    });
  }
);
