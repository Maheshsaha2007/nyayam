import crypto from "crypto";
import { updateDb } from "@/lib/db";
import { withObservability } from "@/lib/http/route-handler";
import { withIdempotency } from "@/lib/idempotency";
import { enqueueJob } from "@/lib/queue";
import { RATE_LIMITS } from "@/lib/rate-limit";
import { requireAuth } from "@/lib/rbac";
import type { ConsultationRecord } from "@/lib/types";
import { ensureWorkersRegistered } from "@/lib/workers/jobs";

export const POST = withObservability(
  {
    route: "/api/consultations/complete",
    timeoutMs: 8000,
    rateLimit: RATE_LIMITS.api,
  },
  async (req: Request) => {
    const auth = await requireAuth({
      permissions: ["consultations:complete"],
      unauthorizedMessage: "Unauthorized",
    });
    if (!auth.ok) return auth.response;

    ensureWorkersRegistered();
    const rawBody = await req.text();

    return withIdempotency(
      req,
      `consultations:complete:${auth.session.userId}`,
      rawBody,
      async () => {
        try {
          const body = JSON.parse(rawBody || "{}") as {
            bookingId?: string;
            durationMinutes?: number;
            adviceGiven?: string;
          };
          const { bookingId, durationMinutes, adviceGiven } = body;

          if (!bookingId) {
            return {
              status: 400,
              body: { error: "Booking ID is required." },
            };
          }

          const record = await updateDb<ConsultationRecord>((db) => {
            const booking = db.bookings.find((b) => b.id === bookingId);
            if (!booking) {
              throw new Error("Booking not found.");
            }

            const isParticipant =
              booking.userId === auth.session.userId ||
              (auth.session.role === "lawyer" &&
                booking.lawyerId === auth.session.lawyerId) ||
              auth.session.role === "admin";

            if (!isParticipant) {
              const err = new Error("Access denied.") as Error & {
                statusCode?: number;
              };
              err.statusCode = 403;
              throw err;
            }

            const existing = db.consultations.find(
              (c) => c.bookingId === bookingId
            );
            if (existing) {
              if (
                adviceGiven?.trim() &&
                auth.session.role === "lawyer" &&
                auth.session.lawyerId === booking.lawyerId
              ) {
                existing.adviceGiven = adviceGiven.trim();
              }
              return existing;
            }

            const lawyer = db.lawyers.find((l) => l.id === booking.lawyerId);
            if (!lawyer) {
              throw new Error("Advocate not found.");
            }

            booking.status = "completed";

            const now = new Date();
            const recordingId = `REC-${crypto
              .randomBytes(4)
              .toString("hex")
              .toUpperCase()}`;
            const consultationId = `CONS-${crypto
              .randomBytes(3)
              .toString("hex")
              .toUpperCase()}`;

            const defaultAdvice =
              adviceGiven?.trim() ||
              `Preliminary legal strategy discussed for ${booking.category.replace("-", " ")}. Preserve all original agreements, notices, and payment receipts. Proceed with formal written notice / statutory filing as advised during the session.`;

            const newRecord: ConsultationRecord = {
              id: consultationId,
              bookingId: booking.id,
              userId: booking.userId,
              userName: booking.userName,
              userAadhaarLast4: booking.userAadhaarLast4,
              lawyerId: lawyer.id,
              lawyerName: lawyer.name,
              lawyerBarCouncilId: lawyer.barCouncilId,
              lawyerPhone: lawyer.phone,
              lawyerEmail: lawyer.email,
              lawyerSignatureDataUrl: lawyer.signatureDataUrl || "",
              category: booking.category,
              date: now.toISOString().slice(0, 10),
              time: now.toTimeString().slice(0, 5) + " IST",
              durationMinutes: Math.max(1, Number(durationMinutes) || 12),
              problemSummary: booking.problemSummary,
              adviceGiven: defaultAdvice,
              recordingId,
              recordingUrl: `/recordings/${recordingId}.webm (Encrypted Evidence Vault)`,
              bothConsentedToRecording:
                booking.userRecordingConsent && booking.lawyerRecordingConsent,
              createdAt: now.toISOString(),
            };

            db.consultations.push(newRecord);
            return newRecord;
          });

          // Offload heavy PDF pre-generation & notifications to background queue
          const [pdfJob, notifyJob] = await Promise.all([
            enqueueJob("consultation.pdf.generate", {
              consultationId: record.id,
            }),
            enqueueJob("consultation.notify", {
              consultationId: record.id,
              userId: record.userId,
              lawyerId: record.lawyerId,
            }),
          ]);

          return {
            status: 200,
            body: {
              consultation: record,
              jobs: { pdfJobId: pdfJob.id, notifyJobId: notifyJob.id },
            },
          };
        } catch (err) {
          const statusCode =
            err && typeof err === "object" && "statusCode" in err
              ? Number((err as { statusCode?: number }).statusCode) || 400
              : 400;
          const message =
            err instanceof Error
              ? err.message
              : "Failed to complete consultation.";
          return { status: statusCode, body: { error: message } };
        }
      }
    );
  }
);
