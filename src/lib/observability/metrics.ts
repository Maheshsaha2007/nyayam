/**
 * Real-Time p50 / p95 / p99 API Latency & RED Metrics Monitor
 * ---------------------------------------------------------------------------
 * Tracks bounded sliding-window latency samples per route, status codes,
 * error rates, cache hit ratio, and exposes both JSON snapshots and
 * Prometheus text exposition format.
 */

interface RouteBucket {
  samples: number[];
  totalRequests: number;
  errorRequests: number;
  lastUpdatedAt: number;
}

export interface RouteLatencyStats {
  route: string;
  count: number;
  errorCount: number;
  errorRate: number;
  avgMs: number;
  p50Ms: number;
  p95Ms: number;
  p99Ms: number;
  maxMs: number;
}

const MAX_SAMPLES_PER_ROUTE = 1000;

const globalMetrics = globalThis as unknown as {
  __nyayRouteMetrics?: Map<string, RouteBucket>;
  __nyayCacheCounters?: { hits: number; misses: number };
};

const routeMetrics =
  globalMetrics.__nyayRouteMetrics ??
  (globalMetrics.__nyayRouteMetrics = new Map<string, RouteBucket>());

const cacheCounters =
  globalMetrics.__nyayCacheCounters ??
  (globalMetrics.__nyayCacheCounters = { hits: 0, misses: 0 });

function percentile(sorted: number[], p: number): number {
  if (sorted.length === 0) return 0;
  const idx = Math.min(
    sorted.length - 1,
    Math.max(0, Math.ceil((p / 100) * sorted.length) - 1)
  );
  return Number(sorted[idx].toFixed(2));
}

export function recordApiLatency(
  routeKey: string,
  durationMs: number,
  statusCode: number
): void {
  let bucket = routeMetrics.get(routeKey);
  if (!bucket) {
    bucket = {
      samples: [],
      totalRequests: 0,
      errorRequests: 0,
      lastUpdatedAt: Date.now(),
    };
    routeMetrics.set(routeKey, bucket);
  }

  bucket.totalRequests += 1;
  if (statusCode >= 500) {
    bucket.errorRequests += 1;
  }
  bucket.lastUpdatedAt = Date.now();
  bucket.samples.push(Math.max(0, durationMs));
  if (bucket.samples.length > MAX_SAMPLES_PER_ROUTE) {
    bucket.samples.shift();
  }
}

export function recordCacheAccess(hit: boolean): void {
  if (hit) {
    cacheCounters.hits += 1;
  } else {
    cacheCounters.misses += 1;
  }
}

export function getMetricsSnapshot(): {
  routes: RouteLatencyStats[];
  overall: {
    totalRequests: number;
    errorRequests: number;
    p50Ms: number;
    p95Ms: number;
    p99Ms: number;
  };
  cache: {
    hits: number;
    misses: number;
    hitRate: number;
  };
} {
  const routes: RouteLatencyStats[] = [];
  const allSamples: number[] = [];
  let totalRequests = 0;
  let errorRequests = 0;

  for (const [route, bucket] of routeMetrics.entries()) {
    const sorted = [...bucket.samples].sort((a, b) => a - b);
    allSamples.push(...sorted);
    totalRequests += bucket.totalRequests;
    errorRequests += bucket.errorRequests;

    const sum = sorted.reduce((acc, n) => acc + n, 0);
    routes.push({
      route,
      count: bucket.totalRequests,
      errorCount: bucket.errorRequests,
      errorRate:
        bucket.totalRequests > 0
          ? Number((bucket.errorRequests / bucket.totalRequests).toFixed(4))
          : 0,
      avgMs: sorted.length > 0 ? Number((sum / sorted.length).toFixed(2)) : 0,
      p50Ms: percentile(sorted, 50),
      p95Ms: percentile(sorted, 95),
      p99Ms: percentile(sorted, 99),
      maxMs: sorted.length > 0 ? Number(sorted[sorted.length - 1].toFixed(2)) : 0,
    });
  }

  routes.sort((a, b) => b.p95Ms - a.p95Ms);
  allSamples.sort((a, b) => a - b);

  const totalCache = cacheCounters.hits + cacheCounters.misses;

  return {
    routes,
    overall: {
      totalRequests,
      errorRequests,
      p50Ms: percentile(allSamples, 50),
      p95Ms: percentile(allSamples, 95),
      p99Ms: percentile(allSamples, 99),
    },
    cache: {
      hits: cacheCounters.hits,
      misses: cacheCounters.misses,
      hitRate:
        totalCache > 0
          ? Number((cacheCounters.hits / totalCache).toFixed(4))
          : 0,
    },
  };
}

export function renderPrometheusMetrics(
  circuitBreakers: Record<string, { state: string; failures: number }>
): string {
  const snap = getMetricsSnapshot();
  const lines: string[] = [
    "# HELP nyayshakti_http_requests_total Total HTTP API requests processed",
    "# TYPE nyayshakti_http_requests_total counter",
  ];

  for (const r of snap.routes) {
    lines.push(
      `nyayshakti_http_requests_total{route="${r.route}"} ${r.count}`
    );
  }

  lines.push(
    "# HELP nyayshakti_http_errors_total Total HTTP 5xx responses",
    "# TYPE nyayshakti_http_errors_total counter"
  );
  for (const r of snap.routes) {
    lines.push(
      `nyayshakti_http_errors_total{route="${r.route}"} ${r.errorCount}`
    );
  }

  lines.push(
    "# HELP nyayshakti_api_latency_ms API latency quantiles in milliseconds",
    "# TYPE nyayshakti_api_latency_ms summary"
  );
  for (const r of snap.routes) {
    lines.push(
      `nyayshakti_api_latency_ms{route="${r.route}",quantile="0.5"} ${r.p50Ms}`,
      `nyayshakti_api_latency_ms{route="${r.route}",quantile="0.95"} ${r.p95Ms}`,
      `nyayshakti_api_latency_ms{route="${r.route}",quantile="0.99"} ${r.p99Ms}`
    );
  }

  lines.push(
    "# HELP nyayshakti_cache_access_total Cache hits and misses",
    "# TYPE nyayshakti_cache_access_total counter",
    `nyayshakti_cache_access_total{result="hit"} ${snap.cache.hits}`,
    `nyayshakti_cache_access_total{result="miss"} ${snap.cache.misses}`,
    "# HELP nyayshakti_circuit_breaker_state Circuit breaker state (0=CLOSED, 1=HALF_OPEN, 2=OPEN)",
    "# TYPE nyayshakti_circuit_breaker_state gauge"
  );

  for (const [name, cb] of Object.entries(circuitBreakers)) {
    const val = cb.state === "OPEN" ? 2 : cb.state === "HALF_OPEN" ? 1 : 0;
    lines.push(`nyayshakti_circuit_breaker_state{name="${name}"} ${val}`);
  }

  return lines.join("\n") + "\n";
}

export function resetMetricsForTests(): void {
  routeMetrics.clear();
  cacheCounters.hits = 0;
  cacheCounters.misses = 0;
}
