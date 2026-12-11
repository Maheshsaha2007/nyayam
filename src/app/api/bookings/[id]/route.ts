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

  const updated = await updateDb((db) => {
    const booking = db.bookings.find((b) => b.id === id);
    if (!booking) return null;

    if (typeof userRecordingConsent === "boolean") {
      booking.userRecordingConsent = userRecordingConsent;
    }
    if (typeof lawyerRecordingConsent === "boolean") {
      booking.lawyerRecordingConsent = lawyerRecordingConsent;
    }
    if (status) {
      booking.status = status;
    }
    return booking;
  });

  if (!updated) {
    return NextResponse.json({ error: "Booking not found." }, { status: 404 });
  }

  return NextResponse.json({ booking: updated });
}
