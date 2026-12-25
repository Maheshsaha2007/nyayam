import crypto from "crypto";
import { NextResponse } from "next/server";
import { generateAiLegalResponse } from "@/lib/ai-legal-engine";
import { getServerSession } from "@/lib/auth";
import { paginateArray, readIndexedDb, updateDb } from "@/lib/db";
import { compressedJsonResponse } from "@/lib/http/compression";
import { withObservability } from "@/lib/http/route-handler";
import { withSpan } from "@/lib/observability/telemetry";
import { RATE_LIMITS } from "@/lib/rate-limit";
import { getCircuitBreaker } from "@/lib/resilience/circuit-breaker";
import type { ChatMessage, ChatSession } from "@/lib/types";

const aiBreaker = getCircuitBreaker("ai-legal-engine", {
  failureThreshold: 5,
  resetTimeoutMs: 15_000,
  callTimeoutMs: 6000,
});

export const GET = withObservability(
  { route: "/api/ai-chat", timeoutMs: 4000, rateLimit: RATE_LIMITS.api },
  async (req: Request) => {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({
        chats: [],
        pagination: {
          page: 1,
          limit: 20,
          total: 0,
          totalPages: 1,
          hasNextPage: false,
          hasPrevPage: false,
        },
      });
    }

    const { searchParams } = new URL(req.url);
    const page = searchParams.get("page") || "1";
    const limit = searchParams.get("limit") || "20";

    const indexed = readIndexedDb();
    const userChats = [...(indexed.chatsByUserId.get(session.userId) ?? [])].sort(
      (a, b) => b.updatedAt.localeCompare(a.updatedAt)
    );

    const { items, pagination } = paginateArray(userChats, page, limit, 20, 50);

    return compressedJsonResponse(req, { chats: items, pagination });
  }
);

export const POST = withObservability(
  { route: "/api/ai-chat", timeoutMs: 8000, rateLimit: RATE_LIMITS.aiChat },
  async (req: Request) => {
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

      const result = await updateDb<{
        chat?: ChatSession;
        error?: string;
        statusCode?: number;
      }>(async (db) => {
        let chat = sessionId
          ? db.chats.find((c) => c.id === sessionId)
          : undefined;

        if (chat && chat.userId && chat.userId !== auth?.userId) {
          return {
            error: "Access denied to this chat session.",
            statusCode: 403,
          };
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
            title:
              message.trim().slice(0, 58) +
              (message.trim().length > 58 ? "..." : ""),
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

        const userTurnCount = chat.messages.filter(
          (m) => m.sender === "user"
        ).length;
        const prevCategory = userTurnCount > 1 ? chat.detectedCategory : undefined;

        const aiReply = await withSpan(
          "ai.legalEngine.respond",
          { "ai.turn": userTurnCount },
          () =>
            aiBreaker.execute(async () =>
              generateAiLegalResponse(message.trim(), userTurnCount, prevCategory)
            )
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
);
