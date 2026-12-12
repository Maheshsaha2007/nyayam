import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";
import { readDb, updateDb } from "@/lib/db";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const db = readDb();
  const booking = db.bookings.find((b) => b.id === id);

  if (!booking) {
    return NextResponse.json({ error: "Booking not found." }, { status: 404 });
  }

  const isParticipant =
    booking.userId === session.userId ||
    (session.role === "lawyer" && booking.lawyerId === session.lawyerId);

  if (!isParticipant) {
    return NextResponse.json({ error: "Access denied." }, { status: 403 });
  }

  const lawyer = db.lawyers.find((l) => l.id === booking.lawyerId);
  const consultation = db.consultations.find((c) => c.bookingId === booking.id);

  return NextResponse.json({ booking, lawyer, consultation: consultation || null });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const body = await req.json();
  const { userRecordingConsent, lawyerRecordingConsent, status } = body as {
    userRecordingConsent?: boolean;
    lawyerRecordingConsent?: boolean;
    status?: "scheduled" | "in-call" | "completed";
  };

  if (status && !["scheduled", "in-call", "completed"].includes(status)) {
    return NextResponse.json({ error: "Invalid booking status." }, { status: 400 });
  }

  const outcome = await updateDb<{ error?: string; statusCode?: number; booking?: unknown }>(
    (db) => {
      const booking = db.bookings.find((b) => b.id === id);
      if (!booking) return { error: "Booking not found.", statusCode: 404 };

      const isParticipant =
        booking.userId === session.userId ||
        (session.role === "lawyer" && booking.lawyerId === session.lawyerId);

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
    }
  );

  if (outcome.error) {
    return NextResponse.json(
      { error: outcome.error },
      { status: outcome.statusCode || 400 }
    );
  }

  return NextResponse.json({ booking: outcome.booking });
}
