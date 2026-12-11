import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";
import { readDb } from "@/lib/db";

export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ user: null });
  }

  const db = readDb();
  const user = db.users.find((u) => u.id === session.userId);
  if (!user) {
    return NextResponse.json({ user: null });
  }

  const { aadhaarHash: _omitted, ...safeUser } = user;
  return NextResponse.json({ user: safeUser });
}
