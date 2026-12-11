import { NextResponse } from "next/server";
import { getSessionCookieConfig, signSession } from "@/lib/auth";
import { updateDb } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { barCouncilId, passcode } = body as {
      barCouncilId?: string;
      passcode?: string;
    };

    if (!barCouncilId || !passcode) {
      return NextResponse.json(
        { error: "Bar Council ID and passcode are required." },
        { status: 400 }
      );
    }

    if (passcode.trim() !== "123456" && passcode.trim() !== "NYAY2026") {
      return NextResponse.json(
        { error: "Invalid advocate passcode. Use 123456 for demo access." },
        { status: 401 }
      );
    }

    const user = await updateDb((db) => {
      const lawyer = db.lawyers.find(
        (l) => l.barCouncilId.toLowerCase() === barCouncilId.trim().toLowerCase()
      );
      if (!lawyer) {
        return null;
      }

      let lawyerUser = db.users.find(
        (u) => u.role === "lawyer" && u.lawyerId === lawyer.id
      );

      if (!lawyerUser) {
        lawyerUser = {
          id: `user-${lawyer.id}`,
          role: "lawyer",
          name: lawyer.name,
          email: lawyer.email,
          phone: lawyer.phone,
          dob: "1985-01-01",
          verified: true,
          verifiedAt: new Date().toISOString(),
          city: lawyer.city,
          state: lawyer.barCouncilState,
          lawyerId: lawyer.id,
          documents: [],
          createdAt: new Date().toISOString(),
        };
        db.users.push(lawyerUser);
      }

      return lawyerUser;
    });

    if (!user) {
      return NextResponse.json(
        { error: "No verified advocate found with that Bar Council ID." },
        { status: 404 }
      );
    }

    const token = signSession({
      userId: user.id,
      role: "lawyer",
      name: user.name,
      lawyerId: user.lawyerId,
    });

    const response = NextResponse.json({ user });
    response.cookies.set(getSessionCookieConfig(token));
    return response;
  } catch {
    return NextResponse.json(
      { error: "Unable to sign in as advocate." },
      { status: 500 }
    );
  }
}
