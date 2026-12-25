"use client";

export interface ClientFetchOptions extends RequestInit {
  timeoutMs?: number;
  idempotencyKey?: string;
}

export function createIdempotencyKey(prefix = "req"): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Client-side fetch wrapper with AbortController timeout and optional
 * Idempotency-Key propagation.
 */
export async function clientFetch(
  url: string,
  options: ClientFetchOptions = {}
): Promise<Response> {
  const { timeoutMs = 10_000, idempotencyKey, headers, signal, ...rest } = options;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const mergedHeaders = new Headers(headers);
  if (idempotencyKey) {
    mergedHeaders.set("Idempotency-Key", idempotencyKey);
  }

  let abortCleanup: (() => void) | undefined;
  if (signal) {
    if (signal.aborted) {
      controller.abort();
    } else {
      const onAbort = () => controller.abort();
      signal.addEventListener("abort", onAbort, { once: true });
      abortCleanup = () => signal.removeEventListener("abort", onAbort);
    }
  }

  try {
    return await fetch(url, {
      ...rest,
      headers: mergedHeaders,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
    abortCleanup?.();
  }
}
