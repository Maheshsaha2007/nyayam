/**
 * Distributed Background Job Queue
 * ---------------------------------------------------------------------------
 * Offloads heavy work (PDF generation, notifications, audit persistence,
 * scheduled backups) off the request critical path. Uses shared cache/Redis
 * state for job metadata and supports retries with exponential backoff and
 * dead-letter tracking.
 */

import crypto from "crypto";
import { cacheGet, cacheSet } from "./cache";
import { logger } from "./observability/logger";
import { withSpan } from "./observability/telemetry";

export type JobStatus =
  | "queued"
  | "processing"
  | "completed"
  | "failed"
  | "dead_letter";

export interface JobRecord<TPayload = unknown, TResult = unknown> {
  id: string;
  type: string;
  payload: TPayload;
  status: JobStatus;
  attempts: number;
  maxAttempts: number;
  result?: TResult;
  error?: string;
  createdAt: string;
  updatedAt: string;
}

export type JobHandler<TPayload = unknown, TResult = unknown> = (
  payload: TPayload,
  job: JobRecord<TPayload, TResult>
) => Promise<TResult>;

const globalQueue = globalThis as unknown as {
  __nyayJobHandlers?: Map<string, JobHandler<unknown, unknown>>;
};

const handlers =
  globalQueue.__nyayJobHandlers ??
  (globalQueue.__nyayJobHandlers = new Map<string, JobHandler<unknown, unknown>>());

const JOB_TTL_SECONDS = 60 * 60 * 24;

export function registerJobHandler<TPayload, TResult>(
  type: string,
  handler: JobHandler<TPayload, TResult>
): void {
  handlers.set(type, handler as JobHandler<unknown, unknown>);
}

export async function getJobStatus(jobId: string): Promise<JobRecord | null> {
  return cacheGet<JobRecord>(`job:${jobId}`);
}

async function saveJob(job: JobRecord): Promise<void> {
  job.updatedAt = new Date().toISOString();
  await cacheSet(`job:${job.id}`, job, JOB_TTL_SECONDS);
}

async function executeJobWithRetries(job: JobRecord): Promise<void> {
  const handler = handlers.get(job.type);
  if (!handler) {
    job.status = "dead_letter";
    job.error = `No handler registered for job type "${job.type}"`;
    await saveJob(job);
    return;
  }

  while (job.attempts < job.maxAttempts) {
    job.attempts += 1;
    job.status = "processing";
    await saveJob(job);

    try {
      const result = await withSpan(
        `job.execute ${job.type}`,
        { "job.id": job.id, "job.type": job.type, "job.attempt": job.attempts },
        () => handler(job.payload, job)
      );
      job.status = "completed";
      job.result = result;
      job.error = undefined;
      await saveJob(job);
      logger.info("Background job completed", {
        jobId: job.id,
        type: job.type,
        attempts: job.attempts,
      });
      return;
    } catch (err) {
      job.error = err instanceof Error ? err.message : String(err);
      if (job.attempts >= job.maxAttempts) {
        job.status = "dead_letter";
        await saveJob(job);
        logger.error("Background job moved to dead-letter", {
          jobId: job.id,
          type: job.type,
          attempts: job.attempts,
          error: job.error,
        });
        return;
      }
      job.status = "failed";
      await saveJob(job);
      const backoffMs = Math.min(2000, 100 * 2 ** (job.attempts - 1));
      await new Promise((resolve) => setTimeout(resolve, backoffMs));
    }
  }
}

export async function enqueueJob<TPayload>(
  type: string,
  payload: TPayload,
  options?: { maxAttempts?: number; runSync?: boolean }
): Promise<JobRecord<TPayload>> {
  const now = new Date().toISOString();
  const job: JobRecord<TPayload> = {
    id: `job-${crypto.randomBytes(6).toString("hex")}`,
    type,
    payload,
    status: "queued",
    attempts: 0,
    maxAttempts: options?.maxAttempts ?? 3,
    createdAt: now,
    updatedAt: now,
  };

  await saveJob(job);

  if (options?.runSync) {
    await executeJobWithRetries(job);
    return (await getJobStatus(job.id)) as JobRecord<TPayload>;
  }

  // Schedule non-blocking execution off the request critical path
  queueMicrotask(() => {
    void executeJobWithRetries(job);
  });

  return job;
}
