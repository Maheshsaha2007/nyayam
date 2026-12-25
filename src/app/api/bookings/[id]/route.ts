import { NextResponse } from "next/server";
import { sanitizeForClient } from "@/lib/config/server-env";
import { readIndexedDb, updateDb } from "@/lib/db";
import { withObservability } from "@/lib/http/route-handler";
import { RATE_LIMITS } from "@/lib/rate-limit";
import { requireAuth } from "@/lib/rbac";

export const GET = withObservability(
  { route: "/api/bookings/[id]", timeoutMs: 4000, rateLimit: RATE_LIMITS.api },
  async (_req: Request, context: { params: Promise<{ id: string }> }) => {
    const auth = await requireAuth({ unauthorizedMessage: "Unauthorized" });
    if (!auth.ok) return auth.response;

    const { id } = await context.params;
    const indexed = readIndexedDb();
    const booking = indexed.bookingsById.get(id);

    if (!booking) {
      return NextResponse.json({ error: "Booking not found." }, { status: 404 });
    }

    const isParticipant =
      booking.userId === auth.session.userId ||
      (auth.session.role === "lawyer" &&
        booking.lawyerId === auth.session.lawyerId) ||
      auth.session.role === "admin";

    if (!isParticipant) {
      return NextResponse.json({ error: "Access denied." }, { status: 403 });
    }

    // O(1) indexed lookups instead of linear scans
    const rawLawyer = indexed.lawyersById.get(booking.lawyerId);
    const lawyer = rawLawyer
      ? {
          ...sanitizeForClient(rawLawyer as unknown as Record<string, unknown>),
          photoUrl:
            rawLawyer.photoUrl || `/images/advocates/${rawLawyer.id}.webp`,
        }
      : undefined;
    const consultation = indexed.consultationsByBookingId.get(booking.id) || null;

    return NextResponse.json({ booking, lawyer, consultation });
  }
);

export const PATCH = withObservability(
  { route: "/api/bookings/[id]", timeoutMs: 5000, rateLimit: RATE_LIMITS.api },
  async (req: Request, context: { params: Promise<{ id: string }> }) => {
    const auth = await requireAuth({
      permissions: ["bookings:update:participant"],
      unauthorizedMessage: "Unauthorized",
    });
    if (!auth.ok) return auth.response;

    const { id } = await context.params;
    const body = await req.json();
    const { userRecordingConsent, lawyerRecordingConsent, status } = body as {
      userRecordingConsent?: boolean;
      lawyerRecordingConsent?: boolean;
      status?: "scheduled" | "in-call" | "completed";
    };

    if (status && !["scheduled", "in-call", "completed"].includes(status)) {
      return NextResponse.json(
        { error: "Invalid booking status." },
        { status: 400 }
      );
    }

    const outcome = await updateDb<{
      error?: string;
      statusCode?: number;
      booking?: unknown;
    }>((db) => {
      const booking = db.bookings.find((b) => b.id === id);
      if (!booking) return { error: "Booking not found.", statusCode: 404 };

      const isParticipant =
        booking.userId === auth.session.userId ||
        (auth.session.role === "lawyer" &&
          booking.lawyerId === auth.session.lawyerId) ||
        auth.session.role === "admin";

      if (!isParticipant) {
        return { error: "Access denied.", statusCode: 403 };
      }

      if (typeof userRecordingConsent === "boolean") {
        booking.userRecordingConsent = userRecordingConsent;
      }
      if (typeof lawyerRecordingConsent === "boolean") {
        booking.lawyerRecordingConsent = lawyerRecordingConsent;
      }
      if (status) {
        booking.status = status;
      }
      return { booking };
    });

    if (outcome.error) {
      return NextResponse.json(
        { error: outcome.error },
        { status: outcome.statusCode || 400 }
      );
    }

    return NextResponse.json({ booking: outcome.booking });
  }
);
