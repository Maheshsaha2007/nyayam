import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";
import { updateDb } from "@/lib/db";

export async function POST(req: Request) {
  const session = await getServerSession();
  if (!session || session.role !== "lawyer" || !session.lawyerId) {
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
      const lawyer = db.lawyers.find((l) => l.id === session.lawyerId);
      if (lawyer && signatureDataUrl) {
        lawyer.signatureDataUrl = signatureDataUrl;
      }

      if (consultationId) {
        const record = db.consultations.find(
          (c) => c.id === consultationId && c.lawyerId === session.lawyerId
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

    return NextResponse.json({ ok: true, consultation: result });
  } catch {
    return NextResponse.json(
      { error: "Failed to save advocate notes or signature." },
      { status: 500 }
    );
  }
}
