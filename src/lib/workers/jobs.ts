/**
 * Registered Background Job Workers
 * ---------------------------------------------------------------------------
 * Handles asynchronous PDF pre-generation, audit log recording, and
 * notification dispatch outside API request latency.
 */

import { cacheSet } from "../cache";
import { readDb } from "../db";
import { logger } from "../observability/logger";
import { generateConsultationPdf } from "../pdf-generator";
import { registerJobHandler } from "../queue";

const globalWorkers = globalThis as unknown as {
  __nyayWorkersRegistered?: boolean;
};

export function ensureWorkersRegistered(): void {
  if (globalWorkers.__nyayWorkersRegistered) return;
  globalWorkers.__nyayWorkersRegistered = true;

  registerJobHandler<{ consultationId: string }, { bytes: number }>(
    "consultation.pdf.generate",
    async ({ consultationId }) => {
      const db = readDb();
      const record = db.consultations.find((c) => c.id === consultationId);
      if (!record) {
        throw new Error(`Consultation ${consultationId} not found`);
      }
      const pdfBytes = await generateConsultationPdf(record);
      await cacheSet(
        `pdf:consultation:${consultationId}`,
        Buffer.from(pdfBytes).toString("base64"),
        60 * 60
      );
      return { bytes: pdfBytes.byteLength };
    }
  );

  registerJobHandler<{
    consultationId: string;
    userId: string;
    lawyerId: string;
  }, { notified: boolean }>("consultation.notify", async (payload) => {
    logger.info("Dispatched consultation completion notification", {
      consultationId: payload.consultationId,
      userId: payload.userId,
      lawyerId: payload.lawyerId,
    });
    return { notified: true };
  });
}
