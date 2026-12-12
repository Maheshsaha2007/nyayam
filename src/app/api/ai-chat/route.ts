import crypto from "crypto";
import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";
import { readDb, updateDb } from "@/lib/db";
import { generateAiLegalResponse } from "@/lib/ai-legal-engine";
import type { ChatMessage, ChatSession } from "@/lib/types";

export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ chats: [] });
  }
  const db = readDb();
  const chats = db.chats
    .filter((c) => c.userId === session.userId)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  return NextResponse.json({ chats });
}

export async function POST(req: Request) {
  try {
    const auth = await getServerSession();
    const body = await req.json();
    const { sessionId, message } = body as {
      sessionId?: string;
      message?: string;
    };

    if (!message || !message.trim()) {
      return NextResponse.json(
        { error: "Please describe your legal question or situation." },
        { status: 400 }
      );
    }

    const result = await updateDb<{ chat?: ChatSession; error?: string; statusCode?: number }>((db) => {
      let chat = sessionId
        ? db.chats.find((c) => c.id === sessionId)
        : undefined;

      if (chat && chat.userId && chat.userId !== auth?.userId) {
        return { error: "Access denied to this chat session.", statusCode: 403 };
      }

      const userMsg: ChatMessage = {
        id: `msg-${crypto.randomUUID().slice(0, 8)}`,
        sender: "user",
        content: message.trim(),
        timestamp: new Date().toISOString(),
      };

      if (!chat) {
        chat = {
          id: `chat-${crypto.randomUUID().slice(0, 8)}`,
          userId: auth?.userId ?? null,
          title: message.trim().slice(0, 58) + (message.trim().length > 58 ? "..." : ""),
          detectedCategory: "others",
          messages: [],
          status: "active",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        db.chats.push(chat);
      } else if (auth && !chat.userId) {
        chat.userId = auth.userId;
      }

      chat.messages.push(userMsg);

      const userTurnCount = chat.messages.filter((m) => m.sender === "user").length;
      const aiReply = generateAiLegalResponse(
        message.trim(),
        userTurnCount,
        userTurnCount > 1 ? chat.detectedCategory : undefined
      );

      chat.detectedCategory = aiReply.detectedCategory;
      chat.updatedAt = new Date().toISOString();

      const assistantMsg: ChatMessage = {
        id: `msg-${crypto.randomUUID().slice(0, 8)}`,
        sender: "assistant",
        content: aiReply.content,
        timestamp: new Date().toISOString(),
        clarifyingQuestions: aiReply.clarifyingQuestions,
        guidance: aiReply.guidance,
      };

      chat.messages.push(assistantMsg);
      return { chat };
    });

    if (result.error) {
      return NextResponse.json(
        { error: result.error },
        { status: result.statusCode || 403 }
      );
    }

    return NextResponse.json({ chat: result.chat });
  } catch {
    return NextResponse.json(
      { error: "Unable to process AI legal query right now." },
      { status: 500 }
    );
  }
}
