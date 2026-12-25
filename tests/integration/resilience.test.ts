import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  cacheDel,
  cacheGet,
  cacheGetOrLoad,
  cacheSet,
  clearMemoryCacheForTests,
} from "@/lib/cache";
import { CircuitBreaker, CircuitOpenError } from "@/lib/resilience/circuit-breaker";
import { TimeoutError, withTimeout } from "@/lib/resilience/timeout";
import { checkRateLimit } from "@/lib/rate-limit";
import { withIdempotency } from "@/lib/idempotency";
import {
  getMetricsSnapshot,
  recordApiLatency,
  renderPrometheusMetrics,
  resetMetricsForTests,
} from "@/lib/observability/metrics";
import { redactLogData } from "@/lib/observability/logger";

describe("Caching, Resilience, Idempotency & Observability Integration", () => {
  it("supports cache-aside get/set/delete and singleflight loader", async () => {
    clearMemoryCacheForTests();
    await cacheSet("test:key", { ok: true }, 30);
    const hit = await cacheGet<{ ok: boolean }>("test:key");
    assert.deepEqual(hit, { ok: true });

    let loadCount = 0;
    const loader = async () => {
      loadCount += 1;
      await new Promise((r) => setTimeout(r, 20));
      return { value: 42 };
    };

    const [a, b] = await Promise.all([
      cacheGetOrLoad("test:singleflight", 30, loader),
      cacheGetOrLoad("test:singleflight", 30, loader),
    ]);
    assert.equal(loadCount, 1);
    assert.equal(a.value.value, 42);
    assert.equal(b.value.value, 42);

    await cacheDel("test:key");
    assert.equal(await cacheGet("test:key"), null);
  });

  it("transitions CircuitBreaker CLOSED -> OPEN -> HALF_OPEN -> CLOSED", async () => {
    const breaker = new CircuitBreaker("test-downstream", {
      failureThreshold: 2,
      resetTimeoutMs: 50,
      halfOpenSuccessThreshold: 1,
    });

    assert.equal(breaker.getState(), "CLOSED");

    await assert.rejects(() =>
      breaker.execute(async () => {
        throw new Error("boom-1");
      })
    );
    await assert.rejects(() =>
      breaker.execute(async () => {
        throw new Error("boom-2");
      })
    );
    assert.equal(breaker.getState(), "OPEN");

    await assert.rejects(
      () => breaker.execute(async () => "ok"),
      CircuitOpenError
    );

    await new Promise((r) => setTimeout(r, 70));
    assert.equal(breaker.getState(), "HALF_OPEN");

    const recovered = await breaker.execute(async () => "recovered");
    assert.equal(recovered, "recovered");
    assert.equal(breaker.getState(), "CLOSED");
  });

  it("enforces API timeouts with TimeoutError (504)", async () => {
    await assert.rejects(
      () =>
        withTimeout(
          new Promise((resolve) => setTimeout(resolve, 150)),
          25,
          "slow-op"
        ),
      (err: unknown) => err instanceof TimeoutError && err.statusCode === 504
    );
  });

  it("enforces distributed rate limiting with standard headers", async () => {
    clearMemoryCacheForTests();
    const policy = { id: "test-rl", limit: 2, windowSeconds: 60 };
    const req = new Request("http://127.0.0.1/api/lawyers", {
      headers: { "x-forwarded-for": "10.0.0.44" },
    });

    const r1 = await checkRateLimit(req, policy);
    const r2 = await checkRateLimit(req, policy);
    const r3 = await checkRateLimit(req, policy);

    assert.equal(r1.allowed, true);
    assert.equal(r2.allowed, true);
    assert.equal(r3.allowed, false);
    assert.equal(r3.headers["X-RateLimit-Limit"], "2");
    assert.equal(r3.headers["X-RateLimit-Remaining"], "0");
    assert.ok(Number(r3.headers["Retry-After"]) >= 1);
  });

  it("replays identical idempotency keys and rejects payload conflicts with 409", async () => {
    clearMemoryCacheForTests();
    let executions = 0;

    const req1 = new Request("http://127.0.0.1/api/bookings", {
      method: "POST",
      headers: { "Idempotency-Key": "idem-abc-123" },
    });
    const res1 = await withIdempotency(req1, "bookings", '{"a":1}', async () => {
      executions += 1;
      return { status: 200, body: { bookingId: "BKG-1" } };
    });
    assert.equal(res1.status, 200);
    assert.equal(executions, 1);

    // Replay same key + same payload
    const req2 = new Request("http://127.0.0.1/api/bookings", {
      method: "POST",
      headers: { "Idempotency-Key": "idem-abc-123" },
    });
    const res2 = await withIdempotency(req2, "bookings", '{"a":1}', async () => {
      executions += 1;
      return { status: 200, body: { bookingId: "BKG-2" } };
    });
    assert.equal(res2.status, 200);
    assert.equal(res2.headers.get("X-Idempotency-Replayed"), "true");
    assert.equal(executions, 1);
    assert.deepEqual(await res2.json(), { bookingId: "BKG-1" });

    // Reuse same key with DIFFERENT payload -> 409 Conflict
    const req3 = new Request("http://127.0.0.1/api/bookings", {
      method: "POST",
      headers: { "Idempotency-Key": "idem-abc-123" },
    });
    const res3 = await withIdempotency(req3, "bookings", '{"a":2}', async () => ({
      status: 200,
      body: {},
    }));
    assert.equal(res3.status, 409);
  });

  it("computes p95 API latency metrics and redacts sensitive PII in logs", () => {
    resetMetricsForTests();
    for (let i = 1; i <= 100; i++) {
      recordApiLatency("GET /api/lawyers", i, 200);
    }
    const snap = getMetricsSnapshot();
    assert.equal(snap.overall.p50Ms, 50);
    assert.equal(snap.overall.p95Ms, 95);
    assert.equal(snap.overall.p99Ms, 99);

    const prom = renderPrometheusMetrics({ redis: { state: "CLOSED", failures: 0 } });
    assert.match(prom, /nyayshakti_api_latency_ms\{route="GET \/api\/lawyers",quantile="0\.95"\} 95/);

    const redacted = redactLogData({
      aadhaarNumber: "987654327890",
      message: "Citizen Aadhaar 9876 5432 7890 verified",
      password: "secret",
    }) as Record<string, unknown>;
    assert.equal(redacted.aadhaarNumber, "[REDACTED]");
    assert.equal(redacted.password, "[REDACTED]");
    assert.equal(redacted.message, "Citizen Aadhaar XXXX-XXXX-7890 verified");
  });
});
