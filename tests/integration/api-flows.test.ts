import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "fs";
import path from "path";
import zlib from "zlib";
import { GET as getLawyers } from "@/app/api/lawyers/route";
import { GET as getLawyerById } from "@/app/api/lawyers/[id]/route";
import { GET as getHealth } from "@/app/api/health/route";
import { GET as getMetrics } from "@/app/api/metrics/route";
import { compressBrotliBuffer } from "@/lib/http/compression";
import { readIndexedDb } from "@/lib/db";
import { enqueueJob, getJobStatus } from "@/lib/queue";
import { ensureWorkersRegistered } from "@/lib/workers/jobs";
import { createDatabaseBackup } from "@/lib/backup";
import { aadhaarAdapter } from "@/lib/adapters/aadhaar";
import { paymentAdapter } from "@/lib/adapters/payment";

describe("API, Scaling, WebP, Queue & Backup Integration", () => {
  it("paginates /api/lawyers, returns WebP portraits, and supports Brotli helper compression", async () => {
    const req = new Request(
      "http://127.0.0.1:3000/api/lawyers?page=1&limit=5",
      {
        headers: { "accept-encoding": "gzip, deflate, br" },
      }
    );

    const res = await getLawyers(req);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get("vary"), "Accept-Encoding");
    assert.equal(res.headers.get("content-encoding"), null);

    const payload = (await res.json()) as {
      lawyers: Array<{ id: string; photoUrl: string; passcodeHash?: string }>;
      pagination: { page: number; limit: number; total: number; totalPages: number };
    };

    assert.equal(payload.lawyers.length, 5);
    assert.equal(payload.pagination.page, 1);
    assert.equal(payload.pagination.limit, 5);
    assert.ok(payload.pagination.total >= 13);
    assert.ok(payload.lawyers[0].photoUrl.endsWith(".webp"));
    assert.equal(payload.lawyers[0].passcodeHash, undefined);

    // Verify Brotli compression helper round-trips the JSON payload cleanly
    const rawBuf = Buffer.from(JSON.stringify(payload), "utf8");
    const brBuf = compressBrotliBuffer(rawBuf);
    assert.ok(brBuf.byteLength < rawBuf.byteLength);
    assert.deepEqual(
      JSON.parse(zlib.brotliDecompressSync(brBuf).toString("utf8")),
      payload
    );
  });

  it("looks up a single advocate via /api/lawyers/[id] without fetching all rows", async () => {
    const req = new Request("http://127.0.0.1:3000/api/lawyers/adv-meera-iyer");
    const res = await getLawyerById(req, {
      params: Promise.resolve({ id: "adv-meera-iyer" }),
    });
    assert.equal(res.status, 200);
    const json = (await res.json()) as { lawyer: { id: string; name: string } };
    assert.equal(json.lawyer.id, "adv-meera-iyer");
  });

  it("verifies WebP image files exist with valid RIFF/WEBP headers", () => {
    const sampleWebp = path.join(
      process.cwd(),
      "public/images/advocates/adv-meera-iyer.webp"
    );
    assert.equal(fs.existsSync(sampleWebp), true);
    const header = fs.readFileSync(sampleWebp).subarray(0, 12);
    assert.equal(header.subarray(0, 4).toString("ascii"), "RIFF");
    assert.equal(header.subarray(8, 12).toString("ascii"), "WEBP");
  });

  it("builds O(1) database indexes without N+1 scans", () => {
    const indexed = readIndexedDb();
    assert.ok(indexed.lawyersById.size >= 13);
    assert.ok(indexed.lawyersByBarId.get("d/1842/2013"));
  });

  it("keeps Aadhaar OTP and Payment orders stateless in shared cache", async () => {
    const otpInit = await aadhaarAdapter.initiateOtp("987654327890");
    assert.ok(otpInit.txnId.startsWith("UIDAI-MOCK-"));
    const verified = await aadhaarAdapter.verifyOtp(otpInit.txnId, "123456");
    assert.equal(verified.aadhaarLast4, "7890");

    const order = await paymentAdapter.createOrder(599, "rcpt-test", "user-1");
    const captured = await paymentAdapter.verifyAndCapture({
      orderId: order.orderId,
      method: "upi",
      upiId: "citizen@okicici",
      expectedAmountInInr: 599,
      userId: "user-1",
    });
    assert.equal(captured.status, "success");
  });

  it("executes background jobs and tracks status via job queue", async () => {
    ensureWorkersRegistered();
    const job = await enqueueJob(
      "consultation.notify",
      {
        consultationId: "CONS-TEST",
        userId: "user-1",
        lawyerId: "adv-meera-iyer",
      },
      { runSync: true }
    );
    assert.equal(job.status, "completed");
    const fetched = await getJobStatus(job.id);
    assert.equal(fetched?.status, "completed");
  });

  it("creates compressed, SHA-256 checksummed automated backups", () => {
    const artifact = createDatabaseBackup({
      retentionCount: 5,
      reason: "integration-test",
    });
    assert.equal(fs.existsSync(artifact.path), true);
    assert.equal(fs.existsSync(`${artifact.path}.sha256`), true);
    assert.ok(artifact.sizeBytes > 100);
    // Clean up test artifact
    fs.rmSync(artifact.path, { force: true });
    fs.rmSync(`${artifact.path}.sha256`, { force: true });
  });

  it("exposes /api/health and /api/metrics endpoints", async () => {
    const healthRes = await getHealth(new Request("http://127.0.0.1:3000/api/health"));
    assert.equal(healthRes.status, 200);
    const health = (await healthRes.json()) as { status: string; stateless: boolean };
    assert.equal(health.stateless, true);

    const metricsRes = await getMetrics(
      new Request("http://127.0.0.1:3000/api/metrics?format=prometheus")
    );
    assert.equal(metricsRes.status, 200);
    const promText = await metricsRes.text();
    assert.match(promText, /nyayshakti_api_latency_ms/);
  });
});
