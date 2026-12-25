import { NextResponse } from "next/server";
import { cacheDelByPrefix } from "@/lib/cache";
import { sanitizeForClient } from "@/lib/config/server-env";
import { paginateArray, readIndexedDb, updateDb } from "@/lib/db";
import { compressedJsonResponse } from "@/lib/http/compression";
import { withObservability } from "@/lib/http/route-handler";
import { RATE_LIMITS } from "@/lib/rate-limit";
import { requireAuth } from "@/lib/rbac";

export const GET = withObservability(
  {
    route: "/api/lawyer-dashboard",
    timeoutMs: 5000,
    rateLimit: RATE_LIMITS.api,
  },
  async (req: Request) => {
    const auth = await requireAuth({
      roles: ["lawyer", "admin"],
      permissions: ["lawyer-dashboard:manage"],
      unauthorizedMessage: "Advocate authentication required.",
    });
    if (!auth.ok) return auth.response;
    if (!auth.session.lawyerId) {
      return NextResponse.json(
        { error: "Advocate authentication required." },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(req.url);
    const page = searchParams.get("page") || "1";
    const limit = searchParams.get("limit") || "20";

    const indexed = readIndexedDb();
    const lawyer = indexed.lawyersById.get(auth.session.lawyerId);
    if (!lawyer) {
      return NextResponse.json({ error: "Advocate not found." }, { status: 404 });
    }

    // O(1) indexed group lookups — zero N+1 scans
    const allBookings = [
      ...(indexed.bookingsByLawyerId.get(lawyer.id) ?? []),
    ].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    const allConsultations = [
      ...(indexed.consultationsByLawyerId.get(lawyer.id) ?? []),
    ].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    const bookingsPage = paginateArray(allBookings, page, limit, 20, 50);
    const consultationsPage = paginateArray(allConsultations, page, limit, 20, 50);

    return compressedJsonResponse(req, {
      lawyer: {
        ...sanitizeForClient(lawyer as unknown as Record<string, unknown>),
        photoUrl: lawyer.photoUrl || `/images/advocates/${lawyer.id}.webp`,
      },
      bookings: bookingsPage.items,
      consultations: consultationsPage.items,
      pagination: {
        bookings: bookingsPage.pagination,
        consultations: consultationsPage.pagination,
      },
    });
  }
);

export const PATCH = withObservability(
  {
    route: "/api/lawyer-dashboard",
    timeoutMs: 5000,
    rateLimit: RATE_LIMITS.api,
  },
  async (req: Request) => {
    const auth = await requireAuth({
      roles: ["lawyer", "admin"],
      permissions: ["lawyer-dashboard:manage"],
      unauthorizedMessage: "Unauthorized",
    });
    if (!auth.ok) return auth.response;
    if (!auth.session.lawyerId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { availability } = body as {
      availability?: "available" | "in-call" | "offline";
    };

    if (
      !availability ||
      !["available", "in-call", "offline"].includes(availability)
    ) {
      return NextResponse.json(
        { error: "Valid availability status required." },
        { status: 400 }
      );
    }

    const lawyer = await updateDb((db) => {
      const target = db.lawyers.find((l) => l.id === auth.session.lawyerId);
      if (target) {
        target.availability = availability;
      }
      return target;
    });

    await cacheDelByPrefix("lawyers:");

    return NextResponse.json({
      lawyer: lawyer
        ? sanitizeForClient(lawyer as unknown as Record<string, unknown>)
        : null,
    });
  }
);
