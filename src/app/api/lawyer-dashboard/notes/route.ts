import { NextResponse } from "next/server";
import { cacheDel } from "@/lib/cache";
import { updateDb } from "@/lib/db";
import { withObservability } from "@/lib/http/route-handler";
import { RATE_LIMITS } from "@/lib/rate-limit";
import { requireAuth } from "@/lib/rbac";

export const POST = withObservability(
  {
    route: "/api/lawyer-dashboard/notes",
    timeoutMs: 5000,
    rateLimit: RATE_LIMITS.api,
  },
  async (req: Request) => {
    const auth = await requireAuth({
      roles: ["lawyer", "admin"],
      permissions: ["consultations:notes:write"],
      unauthorizedMessage: "Unauthorized",
    });
    if (!auth.ok) return auth.response;
    if (!auth.session.lawyerId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
      const body = await req.json();
      const { consultationId, adviceGiven, signatureDataUrl } = body as {
        consultationId?: string;
        adviceGiven?: string;
        signatureDataUrl?: string;
      };

      if (signatureDataUrl) {
        if (
          !signatureDataUrl.startsWith("data:image/png;base64,") ||
          signatureDataUrl.length > 500_000
        ) {
          return NextResponse.json(
            { error: "Invalid digital signature format or size." },
            { status: 400 }
          );
        }
      }

      const result = await updateDb((db) => {
        const lawyer = db.lawyers.find((l) => l.id === auth.session.lawyerId);
        if (lawyer && signatureDataUrl) {
          lawyer.signatureDataUrl = signatureDataUrl;
        }

        if (consultationId) {
          const record = db.consultations.find(
            (c) =>
              c.id === consultationId && c.lawyerId === auth.session.lawyerId
          );
          if (record) {
            if (adviceGiven?.trim()) {
              record.adviceGiven = adviceGiven.trim();
            }
            if (signatureDataUrl) {
              record.lawyerSignatureDataUrl = signatureDataUrl;
            }
            return record;
          }
        }
        return null;
      });

      if (consultationId) {
        await cacheDel(`pdf:consultation:${consultationId}`);
      }

      return NextResponse.json({ ok: true, consultation: result });
    } catch {
      return NextResponse.json(
        { error: "Failed to save advocate notes or signature." },
        { status: 500 }
      );
    }
  }
);
