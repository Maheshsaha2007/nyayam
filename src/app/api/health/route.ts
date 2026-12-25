import { NextResponse } from "next/server";
import { getCacheBackendStatus } from "@/lib/cache";
import { withObservability } from "@/lib/http/route-handler";
import { getMetricsSnapshot } from "@/lib/observability/metrics";
import { getAllCircuitBreakerStates } from "@/lib/resilience/circuit-breaker";

export const GET = withObservability(
  { route: "/api/health", timeoutMs: 3000 },
  async () => {
    const cacheStatus = getCacheBackendStatus();
    const circuits = getAllCircuitBreakerStates();
    const metrics = getMetricsSnapshot();

    const anyCircuitOpen = Object.values(circuits).some(
      (c) => c.state === "OPEN"
    );

    return NextResponse.json(
      {
        status: anyCircuitOpen ? "degraded" : "healthy",
        service: "nyayshakti",
        stateless: true,
        instanceId:
          process.env.HOSTNAME || process.env.POD_NAME || `node-${process.pid}`,
        uptimeSeconds: Math.round(process.uptime()),
        timestamp: new Date().toISOString(),
        cache: cacheStatus,
        circuitBreakers: circuits,
        latency: {
          p50Ms: metrics.overall.p50Ms,
          p95Ms: metrics.overall.p95Ms,
          p99Ms: metrics.overall.p99Ms,
          totalRequests: metrics.overall.totalRequests,
        },
      },
      {
        status: 200,
        headers: { "Cache-Control": "no-store" },
      }
    );
  }
);
