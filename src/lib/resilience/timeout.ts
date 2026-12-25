/**
 * API & Upstream Timeout Enforcement
 * ---------------------------------------------------------------------------
 * Guarantees upstream calls and route handlers never hang indefinitely.
 */

export class TimeoutError extends Error {
  public readonly statusCode = 504;
  public readonly operation: string;
  public readonly timeoutMs: number;

  constructor(operation: string, timeoutMs: number) {
    super(`Operation "${operation}" timed out after ${timeoutMs}ms`);
    this.name = "TimeoutError";
    this.operation = operation;
    this.timeoutMs = timeoutMs;
  }
}

export async function withTimeout<T>(
  work: Promise<T> | ((signal: AbortSignal) => Promise<T>),
  timeoutMs: number,
  operation = "operation"
): Promise<T> {
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;

  const timeoutPromise = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      controller.abort();
      reject(new TimeoutError(operation, timeoutMs));
    }, timeoutMs);
    if (typeof timer.unref === "function") {
      timer.unref();
    }
  });

  try {
    const targetPromise =
      typeof work === "function" ? work(controller.signal) : work;
    return await Promise.race([targetPromise, timeoutPromise]);
  } finally {
    if (timer !== undefined) {
      clearTimeout(timer);
    }
  }
}

export async function fetchWithTimeout(
  input: RequestInfo | URL,
  init: RequestInit = {},
  timeoutMs = 8000
): Promise<Response> {
  return withTimeout(
    async (signal) => {
      const mergedSignal = init.signal
        ? AbortSignal.any([init.signal, signal])
        : signal;
      return fetch(input, { ...init, signal: mergedSignal });
    },
    timeoutMs,
    typeof input === "string" ? input : "fetch"
  );
}
