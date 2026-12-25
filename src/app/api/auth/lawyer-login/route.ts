import { NextResponse } from "next/server";
import { getSessionCookieConfig, signSession } from "@/lib/auth";
import { sanitizeForClient, serverEnv } from "@/lib/config/server-env";
import {
  hashPassword,
  isArgon2idHash,
  verifyPassword,
} from "@/lib/crypto/password";
import { updateDb } from "@/lib/db";
import { withObservability } from "@/lib/http/route-handler";
import { RATE_LIMITS } from "@/lib/rate-limit";

export const POST = withObservability(
  { route: "/api/auth/lawyer-login", timeoutMs: 8000, rateLimit: RATE_LIMITS.auth },
  async (req: Request) => {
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

      const cleanId = barCouncilId.trim().toLowerCase();
      const cleanPasscode = passcode.trim();

      const outcome = await updateDb<{
        error?: string;
        statusCode?: number;
        user?: Record<string, unknown>;
        sessionUserId?: string;
        sessionName?: string;
        lawyerId?: string;
      }>(async (db) => {
        const lawyer = db.lawyers.find(
          (l) => l.barCouncilId.toLowerCase() === cleanId
        );
        if (!lawyer) {
          return {
            error: "No verified advocate found with that Bar Council ID.",
            statusCode: 404,
          };
        }

        // Provision Argon2id hash if the advocate record does not yet store one
        if (!isArgon2idHash(lawyer.passcodeHash)) {
          lawyer.passcodeHash = await hashPassword(serverEnv.advocateDemoPasscode);
        }

        const verified = await verifyPassword(cleanPasscode, lawyer.passcodeHash!);
        if (!verified) {
          return {
            error: "Invalid advocate passcode. Use 123456 for demo access.",
            statusCode: 401,
          };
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
            passwordHash: lawyer.passcodeHash,
            verified: true,
            verifiedAt: new Date().toISOString(),
            city: lawyer.city,
            state: lawyer.barCouncilState,
            lawyerId: lawyer.id,
            documents: [],
            createdAt: new Date().toISOString(),
          };
          db.users.push(lawyerUser);
        } else if (!isArgon2idHash(lawyerUser.passwordHash)) {
          lawyerUser.passwordHash = lawyer.passcodeHash;
        }

        return {
          user: sanitizeForClient(lawyerUser as unknown as Record<string, unknown>),
          sessionUserId: lawyerUser.id,
          sessionName: lawyerUser.name,
          lawyerId: lawyerUser.lawyerId,
        };
      });

      if (outcome.error || !outcome.sessionUserId) {
        return NextResponse.json(
          { error: outcome.error || "Invalid credentials." },
          { status: outcome.statusCode || 401 }
        );
      }

      const token = signSession({
        userId: outcome.sessionUserId,
        role: "lawyer",
        name: outcome.sessionName || "Advocate",
        lawyerId: outcome.lawyerId,
      });

      const response = NextResponse.json({ user: outcome.user });
      response.cookies.set(getSessionCookieConfig(token, req));
      return response;
    } catch {
      return NextResponse.json(
        { error: "Unable to sign in as advocate." },
        { status: 500 }
      );
    }
  }
);
