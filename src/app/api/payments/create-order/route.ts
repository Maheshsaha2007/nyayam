import { paymentAdapter } from "@/lib/adapters/payment";
import { withObservability } from "@/lib/http/route-handler";
import { withIdempotency } from "@/lib/idempotency";
import { RATE_LIMITS } from "@/lib/rate-limit";
import { requireAuth } from "@/lib/rbac";

export const POST = withObservability(
  {
    route: "/api/payments/create-order",
    timeoutMs: 6000,
    rateLimit: RATE_LIMITS.payments,
  },
  async (req: Request) => {
    const auth = await requireAuth({
      permissions: ["payments:create"],
      unauthorizedMessage: "Authentication required.",
    });
    if (!auth.ok) return auth.response;

    const rawBody = await req.text();
    return withIdempotency(
      req,
      `payments:create-order:${auth.session.userId}`,
      rawBody,
      async () => {
        try {
          const body = JSON.parse(rawBody || "{}") as { amount?: unknown };
          const amount = Number(body.amount);
          if (!amount || amount <= 0) {
            return { status: 400, body: { error: "Invalid payment amount." } };
          }
          const order = await paymentAdapter.createOrder(
            amount,
            `rcpt-${Date.now()}`,
            auth.session.userId
          );
          return { status: 200, body: { order } };
        } catch {
          return {
            status: 500,
            body: { error: "Could not initialize payment order." },
          };
        }
      }
    );
  }
);
