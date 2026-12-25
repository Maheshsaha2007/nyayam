import { NextResponse } from "next/server";
import { withObservability } from "@/lib/http/route-handler";
import {
  getMetricsSnapshot,
  renderPrometheusMetrics,
} from "@/lib/observability/metrics";
import { getAllCircuitBreakerStates } from "@/lib/resilience/circuit-breaker";

export const GET = withObservability(
  { route: "/api/metrics", timeoutMs: 3000 },
  async (req: Request) => {
    const { searchParams } = new URL(req.url);
    const format = searchParams.get("format");
    const accept = req.headers.get("accept") || "";
    const circuits = getAllCircuitBreakerStates();

    if (format === "prometheus" || accept.includes("text/plain")) {
      return new NextResponse(renderPrometheusMetrics(circuits), {
        status: 200,
        headers: {
          "Content-Type": "text/plain; version=0.0.4; charset=utf-8",
          "Cache-Control": "no-store",
        },
      });
    }

    return NextResponse.json(
      {
        ...getMetricsSnapshot(),
        circuitBreakers: circuits,
        timestamp: new Date().toISOString(),
      },
      {
        status: 200,
        headers: { "Cache-Control": "no-store" },
      }
    );
  }
);
