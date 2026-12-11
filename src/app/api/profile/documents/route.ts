import crypto from "crypto";
import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";
import { updateDb } from "@/lib/db";
import type { UserDocument } from "@/lib/types";

export async function POST(req: Request) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { title, category, fileType } = body as {
      title?: string;
      category?: string;
      fileType?: string;
    };

    if (!title?.trim()) {
      return NextResponse.json(
        { error: "Document title is required." },
        { status: 400 }
      );
    }

    const doc: UserDocument = {
      id: `doc-${crypto.randomBytes(3).toString("hex")}`,
      title: title.trim(),
      category: category || "others",
      uploadedAt: new Date().toISOString(),
      fileType: fileType || "PDF",
      sizeLabel: "256 KB",
    };

    await updateDb((db) => {
      const user = db.users.find((u) => u.id === session.userId);
      if (user) {
        user.documents.unshift(doc);
      }
    });

    return NextResponse.json({ document: doc });
  } catch {
    return NextResponse.json({ error: "Failed to save document." }, { status: 500 });
  }
}
