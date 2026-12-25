import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";
import { updateDb } from "@/lib/db";
import { withObservability } from "@/lib/http/route-handler";
import { RATE_LIMITS } from "@/lib/rate-limit";

export const POST = withObservability(
  {
    route: "/api/ai-chat/feedback",
    timeoutMs: 4000,
    rateLimit: RATE_LIMITS.api,
  },
  async (req: Request) => {
    try {
      const auth = await getServerSession();
      const body = await req.json();
      const { chatId, messageId, feedback } = body as {
        chatId?: string;
        messageId?: string;
        feedback?: "helpful" | "not-satisfied";
      };

      if (!chatId || !messageId || !feedback) {
        return NextResponse.json(
          { error: "Missing feedback fields." },
          { status: 400 }
        );
      }

      const outcome = await updateDb((db) => {
        const chat = db.chats.find((c) => c.id === chatId);
        if (!chat) return { error: "Chat session not found.", statusCode: 404 };

        if (chat.userId && chat.userId !== auth?.userId) {
          return {
            error: auth ? "Access denied." : "Unauthorized",
            statusCode: auth ? 403 : 401,
          };
        }

        const msg = chat.messages.find((m) => m.id === messageId);
        if (msg) {
          msg.feedback = feedback;
        }
        if (feedback === "not-satisfied") {
          chat.status = "escalated";
        }
        return { chat };
      });

      if ("error" in outcome) {
        return NextResponse.json(
          { error: outcome.error },
          { status: outcome.statusCode }
        );
      }

      return NextResponse.json({ chat: outcome.chat });
    } catch {
      return NextResponse.json(
        { error: "Failed to record feedback." },
        { status: 500 }
      );
    }
  }
);
