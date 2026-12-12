import crypto from "crypto";
import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";
import { updateDb } from "@/lib/db";
import type { ConsultationRecord } from "@/lib/types";

export async function POST(req: Request) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { bookingId, durationMinutes, adviceGiven } = body as {
      bookingId?: string;
      durationMinutes?: number;
      adviceGiven?: string;
    };

    if (!bookingId) {
      return NextResponse.json({ error: "Booking ID is required." }, { status: 400 });
    }

    const record = await updateDb<ConsultationRecord>((db) => {
      const booking = db.bookings.find((b) => b.id === bookingId);
      if (!booking) {
        throw new Error("Booking not found.");
      }

      const isParticipant =
        booking.userId === session.userId ||
        (session.role === "lawyer" && booking.lawyerId === session.lawyerId);

      if (!isParticipant) {
        const err = new Error("Access denied.") as Error & { statusCode?: number };
        err.statusCode = 403;
        throw err;
      }

      const existing = db.consultations.find((c) => c.bookingId === bookingId);
      if (existing) {
        if (
          adviceGiven?.trim() &&
          session.role === "lawyer" &&
          session.lawyerId === booking.lawyerId
        ) {
          existing.adviceGiven = adviceGiven.trim();
        }
        return existing;
      }

      const lawyer = db.lawyers.find((l) => l.id === booking.lawyerId);
      if (!lawyer) {
        throw new Error("Advocate not found.");
      }

      booking.status = "completed";

      const now = new Date();
      const recordingId = `REC-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
      const consultationId = `CONS-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

      const defaultAdvice =
        adviceGiven?.trim() ||
        `Preliminary legal strategy discussed for ${booking.category.replace("-", " ")}. Preserve all original agreements, notices, and payment receipts. Proceed with formal written notice / statutory filing as advised during the session.`;

      const newRecord: ConsultationRecord = {
        id: consultationId,
        bookingId: booking.id,
        userId: booking.userId,
        userName: booking.userName,
        userAadhaarLast4: booking.userAadhaarLast4,
        lawyerId: lawyer.id,
        lawyerName: lawyer.name,
        lawyerBarCouncilId: lawyer.barCouncilId,
        lawyerPhone: lawyer.phone,
        lawyerEmail: lawyer.email,
        lawyerSignatureDataUrl: lawyer.signatureDataUrl || "",
        category: booking.category,
        date: now.toISOString().slice(0, 10),
        time: now.toTimeString().slice(0, 5) + " IST",
        durationMinutes: Math.max(1, Number(durationMinutes) || 12),
        problemSummary: booking.problemSummary,
        adviceGiven: defaultAdvice,
        recordingId,
        recordingUrl: `/recordings/${recordingId}.webm (Encrypted Evidence Vault)`,
        bothConsentedToRecording:
          booking.userRecordingConsent && booking.lawyerRecordingConsent,
        createdAt: now.toISOString(),
      };

      db.consultations.push(newRecord);
      return newRecord;
    });

    return NextResponse.json({ consultation: record });
  } catch (err) {
    const statusCode =
      err && typeof err === "object" && "statusCode" in err
        ? Number((err as { statusCode?: number }).statusCode) || 400
        : 400;
    const message =
      err instanceof Error ? err.message : "Failed to complete consultation.";
    return NextResponse.json({ error: message }, { status: statusCode });
  }
}
