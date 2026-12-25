import crypto from "crypto";
import { updateDb } from "@/lib/db";
import { withObservability } from "@/lib/http/route-handler";
import { withIdempotency } from "@/lib/idempotency";
import { RATE_LIMITS } from "@/lib/rate-limit";
import { requireAuth } from "@/lib/rbac";
import type { UserDocument } from "@/lib/types";

export const POST = withObservability(
  {
    route: "/api/profile/documents",
    timeoutMs: 5000,
    rateLimit: RATE_LIMITS.api,
  },
  async (req: Request) => {
    const auth = await requireAuth({
      permissions: ["profile:write:own"],
      unauthorizedMessage: "Unauthorized",
    });
    if (!auth.ok) return auth.response;

    const rawBody = await req.text();

    return withIdempotency(
      req,
      `profile:documents:${auth.session.userId}`,
      rawBody,
      async () => {
        try {
          const body = JSON.parse(rawBody || "{}") as {
            title?: string;
            category?: string;
            fileType?: string;
          };

          if (!body.title?.trim()) {
            return {
              status: 400,
              body: { error: "Document title is required." },
            };
          }

          const doc: UserDocument = {
            id: `doc-${crypto.randomBytes(3).toString("hex")}`,
            title: body.title.trim(),
            category: body.category || "others",
            uploadedAt: new Date().toISOString(),
            fileType: body.fileType || "PDF",
            sizeLabel: "256 KB",
          };

          await updateDb((db) => {
            const user = db.users.find((u) => u.id === auth.session.userId);
            if (user) {
              user.documents.unshift(doc);
            }
          });

          return { status: 200, body: { document: doc } };
        } catch {
          return { status: 500, body: { error: "Failed to save document." } };
        }
      }
    );
  }
);
