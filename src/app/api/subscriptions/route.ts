import { paymentAdapter } from "@/lib/adapters/payment";
import { updateDb } from "@/lib/db";
import { withObservability } from "@/lib/http/route-handler";
import { withIdempotency } from "@/lib/idempotency";
import { RATE_LIMITS } from "@/lib/rate-limit";
import { requireAuth } from "@/lib/rbac";
import type { PaymentRecord, UserSubscription } from "@/lib/types";

export const POST = withObservability(
  {
    route: "/api/subscriptions",
    timeoutMs: 8000,
    rateLimit: RATE_LIMITS.payments,
  },
  async (req: Request) => {
    const auth = await requireAuth({
      permissions: ["subscriptions:create"],
      unauthorizedMessage:
        "Please sign in with Aadhaar e-KYC before subscribing.",
    });
    if (!auth.ok) return auth.response;

    const rawBody = await req.text();
    return withIdempotency(
      req,
      `subscriptions:create:${auth.session.userId}`,
      rawBody,
      async () => {
        try {
          const body = JSON.parse(rawBody || "{}") as {
            billingCycle?: "monthly" | "yearly";
            method?: "upi" | "card";
            upiId?: string;
          };

          const cycle = body.billingCycle === "yearly" ? "yearly" : "monthly";
          const amount = cycle === "yearly" ? 9999 : 999;

          const order = await paymentAdapter.createOrder(
            amount,
            `sub-${Date.now()}`,
            auth.session.userId
          );
          const verified = await paymentAdapter.verifyAndCapture({
            orderId: order.orderId,
            method: body.method || "upi",
            upiId: body.upiId || "citizen@okicici",
            expectedAmountInInr: amount,
            userId: auth.session.userId,
          });

          const subscription = await updateDb<UserSubscription>((db) => {
            const user = db.users.find((u) => u.id === auth.session.userId);
            if (!user) throw new Error("User not found.");

            const dedicatedLawyer = db.lawyers[0];
            const now = new Date();
            const renews = new Date(now);
            if (cycle === "yearly") {
              renews.setFullYear(renews.getFullYear() + 1);
            } else {
              renews.setMonth(renews.getMonth() + 1);
            }

            const sub: UserSubscription = {
              planId:
                cycle === "yearly" ? "yearly-retainer" : "monthly-retainer",
              planName:
                cycle === "yearly"
                  ? "Lawyer for You — Annual Retainer"
                  : "Lawyer for You — Monthly Retainer",
              billingCycle: cycle,
              status: "active",
              assignedLawyerId: dedicatedLawyer.id,
              assignedLawyerName: dedicatedLawyer.name,
              freeConsultationsRemaining: cycle === "yearly" ? 12 : 1,
              startedAt: now.toISOString(),
              renewsAt: renews.toISOString(),
              amountPaid: amount,
            };

            user.subscription = sub;

            const payRecord: PaymentRecord = {
              id: verified.paymentId,
              userId: user.id,
              orderId: verified.orderId,
              gatewayRef: verified.paymentId,
              method: verified.method,
              amount,
              purpose: "subscription",
              description: sub.planName,
              status: "success",
              createdAt: now.toISOString(),
            };
            db.payments.push(payRecord);

            return sub;
          });

          return { status: 200, body: { subscription } };
        } catch (err) {
          const message =
            err instanceof Error ? err.message : "Subscription failed.";
          return { status: 400, body: { error: message } };
        }
      }
    );
  }
);
