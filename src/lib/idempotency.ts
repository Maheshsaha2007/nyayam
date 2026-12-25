/**
 * Idempotency Key Middleware for Mutating Endpoints
 * ---------------------------------------------------------------------------
 * Ensures retries or double-clicks with the same `Idempotency-Key` header
 * never double-charge or create duplicate bookings/subscriptions/records.
 */

import crypto from "crypto";
import { NextResponse } from "next/server";
import { cacheDel, cacheGet, cacheSet, cacheSetNx } from "./cache";
import { logger } from "./observability/logger";

interface StoredIdempotentResponse {
  payloadHash: string;
  status: number;
  body: unknown;
  createdAt: string;
}

const IDEMPOTENCY_TTL_SECONDS = 60 * 60 * 24; // 24 hours

function hashPayload(rawBody: string): string {
  return crypto.createHash("sha256").update(rawBody).digest("hex");
}

export async function withIdempotency(
  req: Request,
  scope: string,
  rawBody: string,
  handler: () => Promise<{ status: number; body: unknown; headers?: Record<string, string> }>
): Promise<NextResponse> {
  const idempotencyKey = req.headers.get("idempotency-key")?.trim();

  if (!idempotencyKey) {
    const result = await handler();
    return NextResponse.json(result.body, {
      status: result.status,
      headers: result.headers,
    });
  }

  if (idempotencyKey.length > 128 || !/^[a-zA-Z0-9:_-]+$/.test(idempotencyKey)) {
    return NextResponse.json(
      { error: "Invalid Idempotency-Key header format." },
      { status: 400 }
    );
  }

  const payloadHash = hashPayload(rawBody);
  const respKey = `idempotency:resp:${scope}:${idempotencyKey}`;
  const lockKey = `idempotency:lock:${scope}:${idempotencyKey}`;

  const cached = await cacheGet<StoredIdempotentResponse>(respKey);
  if (cached) {
    if (cached.payloadHash !== payloadHash) {
      return NextResponse.json(
        {
          error:
            "Idempotency-Key was already used with a different request payload.",
        },
        { status: 409 }
      );
    }
    logger.info("Idempotent response replayed", { scope, idempotencyKey });
    return NextResponse.json(cached.body, {
      status: cached.status,
      headers: { "X-Idempotency-Replayed": "true" },
    });
  }

  const lockAcquired = await cacheSetNx(lockKey, { startedAt: Date.now() }, 30);
  if (!lockAcquired) {
    // Another request with the same key is currently in flight
    const retryCached = await cacheGet<StoredIdempotentResponse>(respKey);
    if (retryCached && retryCached.payloadHash === payloadHash) {
      return NextResponse.json(retryCached.body, {
        status: retryCached.status,
        headers: { "X-Idempotency-Replayed": "true" },
      });
    }
    return NextResponse.json(
      { error: "A request with this Idempotency-Key is already in progress." },
      { status: 409 }
    );
  }

  try {
    const result = await handler();
    if (result.status < 500) {
      await cacheSet<StoredIdempotentResponse>(
        respKey,
        {
          payloadHash,
          status: result.status,
          body: result.body,
          createdAt: new Date().toISOString(),
        },
        IDEMPOTENCY_TTL_SECONDS
      );
    }
    return NextResponse.json(result.body, {
      status: result.status,
      headers: result.headers,
    });
  } finally {
    await cacheDel(lockKey);
  }
}
