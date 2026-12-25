import crypto from "crypto";
import { NextResponse } from "next/server";
import { aadhaarAdapter } from "@/lib/adapters/aadhaar";
import {
  calculateAge,
  getSessionCookieConfig,
  signSession,
} from "@/lib/auth";
import { sanitizeForClient } from "@/lib/config/server-env";
import { updateDb } from "@/lib/db";
import { withObservability } from "@/lib/http/route-handler";
import { RATE_LIMITS } from "@/lib/rate-limit";
import type { User } from "@/lib/types";

export const POST = withObservability(
  {
    route: "/api/auth/aadhaar/verify",
    timeoutMs: 6000,
    rateLimit: RATE_LIMITS.auth,
  },
  async (req: Request) => {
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
              "Thank you for verifying your details. Under Indian law and NYAYAM's terms, independent consultation accounts require the citizen to be 18 years or older. No account has been created. If you are a minor seeking urgent help, please call Childline 1098 or NALSA 15100 with a parent or guardian.",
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
            email: `${identity.name.toLowerCase().replace(/\s+/g, ".")}@citizen.nyayam.in`,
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

      const safeUser = sanitizeForClient(user as unknown as Record<string, unknown>);
      const response = NextResponse.json({ user: safeUser });
      response.cookies.set(getSessionCookieConfig(token, req));
      return response;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "OTP verification failed.";
      return NextResponse.json({ error: message }, { status: 400 });
    }
  }
);
