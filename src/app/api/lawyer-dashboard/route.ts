import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";
import { readDb, updateDb } from "@/lib/db";

export async function GET() {
  const session = await getServerSession();
  if (!session || session.role !== "lawyer" || !session.lawyerId) {
    return NextResponse.json(
      { error: "Advocate authentication required." },
      { status: 401 }
    );
  }

  const db = readDb();
  const lawyer = db.lawyers.find((l) => l.id === session.lawyerId);
  if (!lawyer) {
    return NextResponse.json({ error: "Advocate not found." }, { status: 404 });
  }

  const bookings = db.bookings
    .filter((b) => b.lawyerId === lawyer.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const consultations = db.consultations
    .filter((c) => c.lawyerId === lawyer.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return NextResponse.json({ lawyer, bookings, consultations });
}

export async function PATCH(req: Request) {
  const session = await getServerSession();
  if (!session || session.role !== "lawyer" || !session.lawyerId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { availability } = body as {
    availability?: "available" | "in-call" | "offline";
  };

  if (!availability) {
    return NextResponse.json({ error: "Availability status required." }, { status: 400 });
  }

  const lawyer = await updateDb((db) => {
    const target = db.lawyers.find((l) => l.id === session.lawyerId);
    if (target) {
      target.availability = availability;
    }
    return target;
  });

  return NextResponse.json({ lawyer });
}
