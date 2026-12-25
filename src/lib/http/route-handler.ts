/**
 * Unified API Route Wrapper
 * ---------------------------------------------------------------------------
 * Combines:
 *   - Request ID & W3C traceparent OpenTelemetry span
 *   - API timeout enforcement (returns 504 on TimeoutError)
 *   - p50 / p95 / p99 latency recording + Server-Timing & X-Response-Time headers
 *   - Structured JSON access & error logging
 *   - Optional rate limiting
 */

import crypto from "crypto";
import { NextResponse } from "next/server";
import { SpanKind } from "@opentelemetry/api";
import { logger } from "../observability/logger";
import { recordApiLatency } from "../observability/metrics";
import { withSpan } from "../observability/telemetry";
import {
  checkRateLimit,
  rateLimitExceededResponse,
  type RateLimitPolicy,
} from "../rate-limit";
import { CircuitOpenError } from "../resilience/circuit-breaker";
import { TimeoutError, withTimeout } from "../resilience/timeout";

export interface RouteOptions {
  route: string;
  timeoutMs?: number;
  rateLimit?: RateLimitPolicy;
}

export function withObservability<TArgs extends unknown[]>(
  options: RouteOptions,
  handler: (req: Request, ...args: TArgs) => Promise<NextResponse | Response>
) {
  return async (req: Request, ...args: TArgs): Promise<NextResponse | Response> => {
    const startedAt = performance.now();
    const requestId = req.headers.get("x-request-id") || crypto.randomUUID();
    const timeoutMs = options.timeoutMs ?? 10_000;
    const routeKey = `${req.method} ${options.route}`;

    let rateHeaders: Record<string, string> = {};

    try {
      if (options.rateLimit) {
        const rl = await checkRateLimit(req, options.rateLimit);
        rateHeaders = rl.headers;
        if (!rl.allowed) {
          const durationMs = performance.now() - startedAt;
          recordApiLatency(routeKey, durationMs, 429);
          logger.warn("Rate limit exceeded", {
            requestId,
            route: routeKey,
            statusCode: 429,
          });
          return rateLimitExceededResponse(rl);
        }
      }

      const response = await withSpan(
        `http.server ${routeKey}`,
        {
          "http.method": req.method,
          "http.route": options.route,
          "http.request_id": requestId,
        },
        async (span) => {
          const res = await withTimeout(handler(req, ...args), timeoutMs, routeKey);
          span.setAttribute("http.status_code", res.status);
          return res;
        },
        { kind: SpanKind.SERVER, parentHeaders: req.headers }
      );

      const durationMs = Number((performance.now() - startedAt).toFixed(2));
      recordApiLatency(routeKey, durationMs, response.status);

      response.headers.set("x-request-id", requestId);
      response.headers.set("x-response-time", `${durationMs}ms`);
      response.headers.set("server-timing", `app;dur=${durationMs}`);
      for (const [k, v] of Object.entries(rateHeaders)) {
        response.headers.set(k, v);
      }

      logger.info("API request completed", {
        requestId,
        method: req.method,
        route: options.route,
        statusCode: response.status,
        durationMs,
      });

      return response;
    } catch (err) {
      const durationMs = Number((performance.now() - startedAt).toFixed(2));
      let status = 500;
      let message = "Internal server error.";

      if (err instanceof TimeoutError) {
        status = 504;
        message = err.message;
      } else if (err instanceof CircuitOpenError) {
        status = 503;
        message = err.message;
      }

      recordApiLatency(routeKey, durationMs, status);
      logger.error("API request failed", {
        requestId,
        method: req.method,
        route: options.route,
        statusCode: status,
        durationMs,
        error: err,
      });

      return NextResponse.json(
        { error: message, requestId },
        {
          status,
          headers: {
            "x-request-id": requestId,
            "x-response-time": `${durationMs}ms`,
            "server-timing": `app;dur=${durationMs}`,
            ...rateHeaders,
          },
        }
      );
    }
  };
}
