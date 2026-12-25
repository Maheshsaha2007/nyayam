/**
 * Distributed Sliding/Fixed Window Rate Limiter
 * ---------------------------------------------------------------------------
 * Uses Redis atomic counters (via src/lib/cache.ts) with automatic in-memory
 * fallback, emitting RFC-aligned `X-RateLimit-*` and `Retry-After` headers.
 */

import { NextResponse } from "next/server";
import { cacheIncrWithWindow } from "./cache";

export interface RateLimitPolicy {
  id: string;
  limit: number;
  windowSeconds: number;
}

export const RATE_LIMITS = {
  auth: { id: "auth", limit: 15, windowSeconds: 60 },
  aiChat: { id: "ai-chat", limit: 30, windowSeconds: 60 },
  payments: { id: "payments", limit: 20, windowSeconds: 60 },
  api: { id: "api", limit: 120, windowSeconds: 60 },
} as const satisfies Record<string, RateLimitPolicy>;

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAtMs: number;
  headers: Record<string, string>;
}

export function getClientIp(req: Request): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) {
    const first = xff.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = req.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "127.0.0.1";
}

export async function checkRateLimit(
  req: Request,
  policy: RateLimitPolicy,
  subjectKey?: string
): Promise<RateLimitResult> {
  const identifier = subjectKey || getClientIp(req);
  const key = `ratelimit:${policy.id}:${identifier}`;
  const { count, resetAtMs } = await cacheIncrWithWindow(
    key,
    policy.windowSeconds
  );

  const remaining = Math.max(0, policy.limit - count);
  const allowed = count <= policy.limit;
  const retryAfterSec = Math.max(1, Math.ceil((resetAtMs - Date.now()) / 1000));

  const headers: Record<string, string> = {
    "X-RateLimit-Limit": String(policy.limit),
    "X-RateLimit-Remaining": String(remaining),
    "X-RateLimit-Reset": String(Math.ceil(resetAtMs / 1000)),
  };

  if (!allowed) {
    headers["Retry-After"] = String(retryAfterSec);
  }

  return {
    allowed,
    limit: policy.limit,
    remaining,
    resetAtMs,
    headers,
  };
}

export function rateLimitExceededResponse(result: RateLimitResult): NextResponse {
  return NextResponse.json(
    {
      error: "Too many requests. Please wait a moment and try again.",
      retryAfterSeconds: Number(result.headers["Retry-After"] || "60"),
    },
    {
      status: 429,
      headers: result.headers,
    }
  );
}
