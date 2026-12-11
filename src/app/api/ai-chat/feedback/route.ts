import { NextResponse } from "next/server";
import { updateDb } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { chatId, messageId, feedback } = body as {
      chatId?: string;
      messageId?: string;
      feedback?: "helpful" | "not-satisfied";
    };

    if (!chatId || !messageId || !feedback) {
      return NextResponse.json({ error: "Missing feedback fields." }, { status: 400 });
    }

    const updated = await updateDb((db) => {
      const chat = db.chats.find((c) => c.id === chatId);
      if (!chat) return null;
      const msg = chat.messages.find((m) => m.id === messageId);
      if (msg) {
        msg.feedback = feedback;
      }
      if (feedback === "not-satisfied") {
        chat.status = "escalated";
      }
      return chat;
    });

    if (!updated) {
      return NextResponse.json({ error: "Chat session not found." }, { status: 404 });
    }

    return NextResponse.json({ chat: updated });
  } catch {
    return NextResponse.json({ error: "Failed to record feedback." }, { status: 500 });
  }
}
