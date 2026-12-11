import crypto from "crypto";
import { NextResponse } from "next/server";
import { aadhaarAdapter } from "@/lib/adapters/aadhaar";
import {
  calculateAge,
  getSessionCookieConfig,
  signSession,
} from "@/lib/auth";
import { updateDb } from "@/lib/db";
import type { User } from "@/lib/types";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { txnId, otp } = body as { txnId?: string; otp?: string };

    if (!txnId || !otp) {
      return NextResponse.json(
        { error: "Transaction ID and 6-digit OTP are required." },
        { status: 400 }
      );
    }

    const identity = await aadhaarAdapter.verifyOtp(txnId, otp);
    const age = calculateAge(identity.dob);

    // Statutory 18+ Age Gate: block access with polite message and NO account creation
    if (age < 18) {
      return NextResponse.json(
        {
          ageBlocked: true,
          age,
          error:
            "Thank you for verifying your details. Under Indian law and NYAYSAKTI's terms, independent consultation accounts require the citizen to be 18 years or older. No account has been created. If you are a minor seeking urgent help, please call Childline 1098 or NALSA 15100 with a parent or guardian.",
        },
        { status: 403 }
      );
    }

    const user = await updateDb<User>((db) => {
      let existing = db.users.find(
        (u) => u.aadhaarHash === identity.aadhaarHash
      );

      if (!existing) {
        existing = {
          id: `user-${crypto.randomUUID().slice(0, 8)}`,
          role: "citizen",
          name: identity.name,
          email: `${identity.name.toLowerCase().replace(/\s+/g, ".")}@citizen.nyaysakti.in`,
          phone: "+91 98XXXXXX29",
          dob: identity.dob,
          aadhaarHash: identity.aadhaarHash,
          aadhaarLast4: identity.aadhaarLast4,
          verified: true,
          verifiedAt: new Date().toISOString(),
          city: identity.city,
          state: identity.state,
          documents: [],
          createdAt: new Date().toISOString(),
        };
        db.users.push(existing);
      } else {
        existing.verified = true;
        existing.verifiedAt = new Date().toISOString();
      }

      return existing;
    });

    const token = signSession({
      userId: user.id,
      role: user.role,
      name: user.name,
    });

    const { aadhaarHash: _omitted, ...safeUser } = user;
    const response = NextResponse.json({ user: safeUser });
    response.cookies.set(getSessionCookieConfig(token));
    return response;
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "OTP verification failed.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
