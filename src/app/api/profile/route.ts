import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";
import { readDb } from "@/lib/db";

export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = readDb();
  const user = db.users.find((u) => u.id === session.userId);
  if (!user) {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }

  const chats = db.chats
    .filter((c) => c.userId === user.id)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  const bookings = db.bookings
    .filter((b) => b.userId === user.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const consultations = db.consultations
    .filter((c) => c.userId === user.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const payments = db.payments
    .filter((p) => p.userId === user.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const lawyerIds = Array.from(new Set(bookings.map((b) => b.lawyerId)));
  const consultedLawyers = db.lawyers.filter((l) => lawyerIds.includes(l.id));

  const { aadhaarHash: _omitted, ...safeUser } = user;

  return NextResponse.json({
    user: safeUser,
    chats,
    bookings,
    consultations,
    payments,
    consultedLawyers,
  });
}
