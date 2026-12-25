/**
 * Structured JSON Logger with Automatic PII & Secret Redaction
 * ---------------------------------------------------------------------------
 * Outputs single-line JSON records compatible with Pino/Datadog/Loki/CloudWatch.
 * Automatically injects OpenTelemetry traceId/spanId when a span is active
 * and redacts Aadhaar numbers, passwords, tokens, and API secrets.
 */

import { trace } from "@opentelemetry/api";

export type LogLevel = "debug" | "info" | "warn" | "error";

const REDACTED_KEYS = new Set([
  "aadhaar",
  "aadhaarnumber",
  "aadhaar_number",
  "aadhaarhash",
  "aadhaar_hash",
  "password",
  "passcode",
  "passwordhash",
  "password_hash",
  "passcodehash",
  "token",
  "sessionsecret",
  "secret",
  "authorization",
  "cookie",
  "set-cookie",
  "apikey",
  "api_key",
  "supabasesecretkey",
  "razorpaykeysecret",
]);

function maskSensitiveStrings(value: string): string {
  // Mask 12-digit Aadhaar-like numbers (e.g., 987654327890 or 9876 5432 7890)
  return value.replace(/\b(\d{4})[\s-]?(\d{4})[\s-]?(\d{4})\b/g, "XXXX-XXXX-$3");
}

export function redactLogData(input: unknown, depth = 0): unknown {
  if (depth > 5) return "[TRUNCATED]";
  if (input === null || input === undefined) return input;
  if (typeof input === "string") return maskSensitiveStrings(input);
  if (typeof input === "number" || typeof input === "boolean") return input;
  if (input instanceof Error) {
    return {
      name: input.name,
      message: maskSensitiveStrings(input.message),
      stack: process.env.NODE_ENV === "production" ? undefined : input.stack,
    };
  }
  if (Array.isArray(input)) {
    return input.slice(0, 50).map((item) => redactLogData(item, depth + 1));
  }
  if (typeof input === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(input as Record<string, unknown>)) {
      if (REDACTED_KEYS.has(k.toLowerCase())) {
        out[k] = "[REDACTED]";
      } else {
        out[k] = redactLogData(v, depth + 1);
      }
    }
    return out;
  }
  return String(input);
}

const INSTANCE_ID =
  process.env.HOSTNAME ||
  process.env.POD_NAME ||
  `node-${process.pid}`;

const LOG_LEVEL_PRIORITY: Record<LogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

function getMinLevel(): LogLevel {
  const envLevel = (process.env.LOG_LEVEL || "").toLowerCase() as LogLevel;
  if (envLevel in LOG_LEVEL_PRIORITY) return envLevel;
  return process.env.NODE_ENV === "test" ? "warn" : "info";
}

function writeLog(
  level: LogLevel,
  msg: string,
  meta?: Record<string, unknown>
): void {
  if (LOG_LEVEL_PRIORITY[level] < LOG_LEVEL_PRIORITY[getMinLevel()]) {
    return;
  }

  const activeSpan = trace.getActiveSpan();
  const spanCtx = activeSpan?.spanContext();

  const record: Record<string, unknown> = {
    timestamp: new Date().toISOString(),
    level,
    service: "nyayshakti",
    env: process.env.NODE_ENV || "development",
    instanceId: INSTANCE_ID,
    ...(spanCtx
      ? { traceId: spanCtx.traceId, spanId: spanCtx.spanId }
      : {}),
    msg: maskSensitiveStrings(msg),
    ...(meta ? (redactLogData(meta) as Record<string, unknown>) : {}),
  };

  const line = JSON.stringify(record);
  if (level === "error") {
    console.error(line);
  } else if (level === "warn") {
    console.warn(line);
  } else {
    console.log(line);
  }
}

export const logger = {
  debug: (msg: string, meta?: Record<string, unknown>) => writeLog("debug", msg, meta),
  info: (msg: string, meta?: Record<string, unknown>) => writeLog("info", msg, meta),
  warn: (msg: string, meta?: Record<string, unknown>) => writeLog("warn", msg, meta),
  error: (msg: string, meta?: Record<string, unknown>) => writeLog("error", msg, meta),
};
