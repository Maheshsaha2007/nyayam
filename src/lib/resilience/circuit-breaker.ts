/**
 * 3-State Circuit Breaker (CLOSED -> OPEN -> HALF_OPEN)
 * ---------------------------------------------------------------------------
 * Protects the application from cascading failures when downstream systems
 * (Redis, Supabase, Payment Gateway, Aadhaar e-KYC, AI Engine) degrade.
 */

import { logger } from "../observability/logger";
import { withTimeout } from "./timeout";

export type CircuitState = "CLOSED" | "OPEN" | "HALF_OPEN";

export interface CircuitBreakerOptions {
  failureThreshold?: number;
  resetTimeoutMs?: number;
  halfOpenSuccessThreshold?: number;
  callTimeoutMs?: number;
}

export class CircuitOpenError extends Error {
  public readonly statusCode = 503;
  public readonly circuitName: string;

  constructor(name: string) {
    super(`Circuit breaker "${name}" is OPEN; downstream temporarily bypassed.`);
    this.name = "CircuitOpenError";
    this.circuitName = name;
  }
}

export class CircuitBreaker {
  public readonly name: string;
  private state: CircuitState = "CLOSED";
  private failures = 0;
  private halfOpenSuccesses = 0;
  private openedAt = 0;

  private readonly failureThreshold: number;
  private readonly resetTimeoutMs: number;
  private readonly halfOpenSuccessThreshold: number;
  private readonly callTimeoutMs?: number;

  constructor(name: string, options: CircuitBreakerOptions = {}) {
    this.name = name;
    this.failureThreshold = options.failureThreshold ?? 5;
    this.resetTimeoutMs = options.resetTimeoutMs ?? 15_000;
    this.halfOpenSuccessThreshold = options.halfOpenSuccessThreshold ?? 2;
    this.callTimeoutMs = options.callTimeoutMs;
  }

  public getState(): CircuitState {
    if (
      this.state === "OPEN" &&
      Date.now() - this.openedAt >= this.resetTimeoutMs
    ) {
      this.state = "HALF_OPEN";
      this.halfOpenSuccesses = 0;
    }
    return this.state;
  }

  public getSnapshot() {
    return {
      name: this.name,
      state: this.getState(),
      failures: this.failures,
      openedAt: this.openedAt || null,
    };
  }

  public reset(): void {
    this.state = "CLOSED";
    this.failures = 0;
    this.halfOpenSuccesses = 0;
    this.openedAt = 0;
  }

  public async execute<T>(
    fn: () => Promise<T>,
    fallback?: (err: unknown) => T | Promise<T>
  ): Promise<T> {
    const currentState = this.getState();

    if (currentState === "OPEN") {
      const openErr = new CircuitOpenError(this.name);
      if (fallback) return fallback(openErr);
      throw openErr;
    }

    try {
      const result = this.callTimeoutMs
        ? await withTimeout(fn(), this.callTimeoutMs, `circuit:${this.name}`)
        : await fn();

      this.onSuccess();
      return result;
    } catch (err) {
      this.onFailure(err);
      if (fallback) {
        return fallback(err);
      }
      throw err;
    }
  }

  private onSuccess(): void {
    if (this.state === "HALF_OPEN") {
      this.halfOpenSuccesses += 1;
      if (this.halfOpenSuccesses >= this.halfOpenSuccessThreshold) {
        this.state = "CLOSED";
        this.failures = 0;
        this.halfOpenSuccesses = 0;
        logger.info("Circuit breaker closed after recovery", {
          circuit: this.name,
        });
      }
    } else {
      this.failures = 0;
    }
  }

  private onFailure(err: unknown): void {
    if (this.state === "HALF_OPEN") {
      this.state = "OPEN";
      this.openedAt = Date.now();
      this.halfOpenSuccesses = 0;
      logger.warn("Circuit breaker re-opened from HALF_OPEN", {
        circuit: this.name,
        error: err instanceof Error ? err.message : String(err),
      });
      return;
    }

    this.failures += 1;
    if (this.failures >= this.failureThreshold) {
      this.state = "OPEN";
      this.openedAt = Date.now();
      logger.warn("Circuit breaker tripped to OPEN", {
        circuit: this.name,
        failures: this.failures,
      });
    }
  }
}

const globalBreakers = globalThis as unknown as {
  __nyayCircuitBreakers?: Map<string, CircuitBreaker>;
};

const breakerRegistry =
  globalBreakers.__nyayCircuitBreakers ??
  (globalBreakers.__nyayCircuitBreakers = new Map<string, CircuitBreaker>());

export function getCircuitBreaker(
  name: string,
  options?: CircuitBreakerOptions
): CircuitBreaker {
  let breaker = breakerRegistry.get(name);
  if (!breaker) {
    breaker = new CircuitBreaker(name, options);
    breakerRegistry.set(name, breaker);
  }
  return breaker;
}

export function getAllCircuitBreakerStates(): Record<
  string,
  { state: CircuitState; failures: number; openedAt: number | null }
> {
  const out: Record<
    string,
    { state: CircuitState; failures: number; openedAt: number | null }
  > = {};
  for (const [name, breaker] of breakerRegistry.entries()) {
    const snap = breaker.getSnapshot();
    out[name] = {
      state: snap.state,
      failures: snap.failures,
      openedAt: snap.openedAt,
    };
  }
  return out;
}
