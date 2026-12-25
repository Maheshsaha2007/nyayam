import { NextResponse } from "next/server";
import { sanitizeForClient } from "@/lib/config/server-env";
import { paginateArray, readIndexedDb } from "@/lib/db";
import { compressedJsonResponse } from "@/lib/http/compression";
import { withObservability } from "@/lib/http/route-handler";
import { RATE_LIMITS } from "@/lib/rate-limit";
import { requireAuth } from "@/lib/rbac";
import type { Lawyer } from "@/lib/types";

export const GET = withObservability(
  { route: "/api/profile", timeoutMs: 5000, rateLimit: RATE_LIMITS.api },
  async (req: Request) => {
    const auth = await requireAuth({
      permissions: ["profile:read:own"],
      unauthorizedMessage: "Unauthorized",
    });
    if (!auth.ok) return auth.response;

    const { searchParams } = new URL(req.url);
    const page = searchParams.get("page") || "1";
    const limit = searchParams.get("limit") || "20";

    const indexed = readIndexedDb();
    const user = indexed.usersById.get(auth.session.userId);
    if (!user) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    // O(1) indexed group lookups — zero N+1 scans
    const allChats = [...(indexed.chatsByUserId.get(user.id) ?? [])].sort(
      (a, b) => b.updatedAt.localeCompare(a.updatedAt)
    );
    const allBookings = [...(indexed.bookingsByUserId.get(user.id) ?? [])].sort(
      (a, b) => b.createdAt.localeCompare(a.createdAt)
    );
    const allConsultations = [
      ...(indexed.consultationsByUserId.get(user.id) ?? []),
    ].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const allPayments = [...(indexed.paymentsByUserId.get(user.id) ?? [])].sort(
      (a, b) => b.createdAt.localeCompare(a.createdAt)
    );

    const consultedLawyers: Array<Record<string, unknown>> = [];
    const seenLawyers = new Set<string>();
    for (const b of allBookings) {
      if (seenLawyers.has(b.lawyerId)) continue;
      seenLawyers.add(b.lawyerId);
      const lawyer: Lawyer | undefined = indexed.lawyersById.get(b.lawyerId);
      if (lawyer) {
        consultedLawyers.push({
          ...sanitizeForClient(lawyer as unknown as Record<string, unknown>),
          photoUrl: lawyer.photoUrl || `/images/advocates/${lawyer.id}.webp`,
        });
      }
    }

    const chatsPage = paginateArray(allChats, page, limit, 20, 50);
    const bookingsPage = paginateArray(allBookings, page, limit, 20, 50);
    const consultationsPage = paginateArray(allConsultations, page, limit, 20, 50);
    const paymentsPage = paginateArray(allPayments, page, limit, 20, 50);

    return compressedJsonResponse(req, {
      user: sanitizeForClient(user as unknown as Record<string, unknown>),
      chats: chatsPage.items,
      bookings: bookingsPage.items,
      consultations: consultationsPage.items,
      payments: paymentsPage.items,
      consultedLawyers,
      pagination: {
        chats: chatsPage.pagination,
        bookings: bookingsPage.pagination,
        consultations: consultationsPage.pagination,
        payments: paymentsPage.pagination,
      },
    });
  }
);
