import { NextResponse } from "next/server";
import { cacheGet, cacheSet } from "@/lib/cache";
import { readIndexedDb } from "@/lib/db";
import { withObservability } from "@/lib/http/route-handler";
import { generateConsultationPdf } from "@/lib/pdf-generator";
import { RATE_LIMITS } from "@/lib/rate-limit";
import { requireAuth } from "@/lib/rbac";

export const GET = withObservability(
  {
    route: "/api/consultations/[id]/pdf",
    timeoutMs: 8000,
    rateLimit: RATE_LIMITS.api,
  },
  async (_req: Request, context: { params: Promise<{ id: string }> }) => {
    const auth = await requireAuth({
      permissions: ["consultations:read:participant"],
      unauthorizedMessage: "Unauthorized",
    });
    if (!auth.ok) return auth.response;

    const { id } = await context.params;
    const indexed = readIndexedDb();
    const record = indexed.consultationsById.get(id);

    if (!record) {
      return NextResponse.json(
        { error: "Consultation record not found." },
        { status: 404 }
      );
    }

    const isAuthorized =
      record.userId === auth.session.userId ||
      (auth.session.role === "lawyer" &&
        record.lawyerId === auth.session.lawyerId) ||
      auth.session.role === "admin";

    if (!isAuthorized) {
      return NextResponse.json({ error: "Access denied." }, { status: 403 });
    }

    const cacheKey = `pdf:consultation:${record.id}`;
    const cachedBase64 = await cacheGet<string>(cacheKey);
    const pdfBuffer = cachedBase64
      ? Buffer.from(cachedBase64, "base64")
      : Buffer.from(await generateConsultationPdf(record));

    if (!cachedBase64) {
      await cacheSet(cacheKey, pdfBuffer.toString("base64"), 60 * 60);
    }

    return new NextResponse(pdfBuffer, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="NYAYAM-Record-${record.id}.pdf"`,
        "Cache-Control": "no-store",
        "X-PDF-Cache": cachedBase64 ? "HIT" : "MISS",
      },
    });
  }
);
