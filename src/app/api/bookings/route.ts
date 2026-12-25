import crypto from "crypto";
import { paymentAdapter } from "@/lib/adapters/payment";
import { SESSION_FAIR_USE_MINUTES } from "@/lib/adapters/webrtc";
import { updateDb } from "@/lib/db";
import { withObservability } from "@/lib/http/route-handler";
import { withIdempotency } from "@/lib/idempotency";
import { RATE_LIMITS } from "@/lib/rate-limit";
import { requireAuth } from "@/lib/rbac";
import type { Booking, PaymentRecord, PracticeAreaSlug } from "@/lib/types";

export const POST = withObservability(
  {
    route: "/api/bookings",
    timeoutMs: 8000,
    rateLimit: RATE_LIMITS.payments,
  },
  async (req: Request) => {
    const auth = await requireAuth({
      permissions: ["bookings:create"],
      unauthorizedMessage: "Please sign in first.",
    });
    if (!auth.ok) return auth.response;

    const rawBody = await req.text();
    return withIdempotency(
      req,
      `bookings:create:${auth.session.userId}`,
      rawBody,
      async () => {
        try {
          const body = JSON.parse(rawBody || "{}") as {
            lawyerId?: string;
            category?: PracticeAreaSlug;
            problemSummary?: string;
            chatSessionId?: string;
            orderId?: string;
            method?: "upi" | "card";
            upiId?: string;
            useRetainerBenefit?: boolean;
          };

          const {
            lawyerId,
            category,
            problemSummary,
            chatSessionId,
            orderId,
            method,
            upiId,
            useRetainerBenefit,
          } = body;

          if (!lawyerId || !problemSummary?.trim()) {
            return {
              status: 400,
              body: { error: "Lawyer selection and problem summary are required." },
            };
          }

          const result = await updateDb<{
            booking: Booking;
            payment: PaymentRecord | null;
          }>(async (db) => {
            const user = db.users.find((u) => u.id === auth.session.userId);
            const lawyer = db.lawyers.find((l) => l.id === lawyerId);
            if (!user || !lawyer) {
              throw new Error("User or Advocate record not found.");
            }

            let paymentRecord: PaymentRecord | null = null;
            let finalAmount = lawyer.fixedFee;

            if (
              useRetainerBenefit &&
              user.subscription?.status === "active" &&
              user.subscription.freeConsultationsRemaining > 0
            ) {
              user.subscription.freeConsultationsRemaining -= 1;
              finalAmount = 0;
            } else {
              if (!orderId || !method) {
                throw new Error("Payment order details are required.");
              }
              const verified = await paymentAdapter.verifyAndCapture({
                orderId,
                method,
                upiId,
                expectedAmountInInr: lawyer.fixedFee,
                userId: user.id,
              });
              paymentRecord = {
                id: verified.paymentId,
                userId: user.id,
                orderId: verified.orderId,
                gatewayRef: verified.paymentId,
                method: verified.method,
                amount: lawyer.fixedFee,
                purpose: "consultation",
                description: `Fixed-fee consultation with ${lawyer.name}`,
                status: "success",
                createdAt: new Date().toISOString(),
              };
              db.payments.push(paymentRecord);
            }

            const booking: Booking = {
              id: `BKG-${crypto.randomBytes(3).toString("hex").toUpperCase()}`,
              userId: user.id,
              userName: user.name,
              userAadhaarLast4: user.aadhaarLast4 || "7890",
              lawyerId: lawyer.id,
              lawyerName: lawyer.name,
              category: category || lawyer.practiceAreas[0] || "others",
              problemSummary: problemSummary.trim(),
              chatSessionId,
              amount: finalAmount,
              fairUseMinutes: SESSION_FAIR_USE_MINUTES,
              paymentId: paymentRecord?.id || "RETAINER-FREE-MONTHLY",
              paymentStatus: "paid",
              status: "scheduled",
              userRecordingConsent: false,
              lawyerRecordingConsent: false,
              createdAt: new Date().toISOString(),
            };

            db.bookings.push(booking);
            return { booking, payment: paymentRecord };
          });

          return { status: 200, body: result };
        } catch (err) {
          const message =
            err instanceof Error ? err.message : "Failed to create booking.";
          return { status: 400, body: { error: message } };
        }
      }
    );
  }
);
