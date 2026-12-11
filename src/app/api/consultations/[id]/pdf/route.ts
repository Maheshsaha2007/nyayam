import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";
import { readDb } from "@/lib/db";
import { generateConsultationPdf } from "@/lib/pdf-generator";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const db = readDb();
  const record = db.consultations.find((c) => c.id === id);

  if (!record) {
    return NextResponse.json(
      { error: "Consultation record not found." },
      { status: 404 }
    );
  }

  const isAuthorized =
    record.userId === session.userId ||
    (session.role === "lawyer" && record.lawyerId === session.lawyerId);

  if (!isAuthorized) {
    return NextResponse.json({ error: "Access denied." }, { status: 403 });
  }

  const pdfBytes = await generateConsultationPdf(record);

  return new NextResponse(Buffer.from(pdfBytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="NYAYSAKTI-Record-${record.id}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}
