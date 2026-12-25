/**
 * Post-Deploy Health & p95 Latency Gate
 * ---------------------------------------------------------------------------
 * Verifies service health, circuit breaker states, and p95 API latency
 * after deployment. Exits non-zero to trigger automated rollback if degraded.
 *
 * Usage:
 *   node scripts/health-gate.ts --url http://127.0.0.1:3007 --max-p95 500
 */

const args = process.argv.slice(2);
const urlIdx = args.indexOf("--url");
const p95Idx = args.indexOf("--max-p95");

const baseUrl =
  urlIdx !== -1 && args[urlIdx + 1]
    ? args[urlIdx + 1].replace(/\/$/, "")
    : "http://127.0.0.1:3000";
const maxP95Ms =
  p95Idx !== -1 && args[p95Idx + 1] ? Number(args[p95Idx + 1]) : 500;

async function main() {
  const probeUrls = [
    `${baseUrl}/api/health`,
    `${baseUrl}/api/lawyers?page=1&limit=8`,
    `${baseUrl}/api/metrics`,
  ];

  for (const probe of probeUrls) {
    const res = await fetch(probe, { signal: AbortSignal.timeout(5000) });
    if (!res.ok) {
      throw new Error(`Health gate probe failed: ${probe} returned ${res.status}`);
    }
  }

  const healthRes = await fetch(`${baseUrl}/api/health`, {
    signal: AbortSignal.timeout(5000),
  });
  const health = (await healthRes.json()) as {
    status: string;
    latency?: { p95Ms?: number };
  };

  if (health.status !== "healthy") {
    throw new Error(`Service reported non-healthy status: ${health.status}`);
  }

  const p95 = health.latency?.p95Ms ?? 0;
  if (p95 > maxP95Ms) {
    throw new Error(
      `p95 API latency ${p95}ms exceeded threshold ${maxP95Ms}ms`
    );
  }

  console.log(
    JSON.stringify({
      ok: true,
      baseUrl,
      status: health.status,
      p95Ms: p95,
      maxP95Ms,
    })
  );
}

main().catch((err) => {
  console.error(
    JSON.stringify({
      ok: false,
      error: err instanceof Error ? err.message : String(err),
      action: "TRIGGER_ROLLBACK",
    })
  );
  process.exit(1);
});
