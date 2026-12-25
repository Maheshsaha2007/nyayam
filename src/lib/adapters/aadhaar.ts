/**
 * Aadhaar e-KYC / OTP Verification Adapter (Stateless + Circuit-Protected)
 * ---------------------------------------------------------------------------
 * Replace MockAadhaarAdapter with a licensed UIDAI KUA / ASA or DigiLocker
 * OAuth2 e-KYC integration in production.
 *
 * Scalability & Resilience:
 *   - Pending OTP sessions are persisted in the shared Redis/cache store
 *     (`aadhaar:otp:<txnId>`) instead of process-local memory so any replica
 *     can verify an OTP initiated by another instance.
 *   - Wrapped with a 3-state CircuitBreaker and strict 5s timeout.
 *
 * Security invariant: Full 12-digit Aadhaar numbers are NEVER persisted.
 * Only an irreversible HMAC-SHA256 hash and the last 4 digits are returned.
 */

import crypto from "crypto";
import { hashAadhaar } from "../auth";
import { cacheDel, cacheGet, cacheSet } from "../cache";
import { withSpan } from "../observability/telemetry";
import { getCircuitBreaker } from "../resilience/circuit-breaker";
import { withTimeout } from "../resilience/timeout";

export interface AadhaarOtpInitResult {
  txnId: string;
  maskedMobile: string;
  demoOtpHint?: string;
}

export interface AadhaarVerifiedIdentity {
  verified: boolean;
  name: string;
  dob: string; // YYYY-MM-DD
  city: string;
  state: string;
  aadhaarHash: string;
  aadhaarLast4: string;
}

export interface AadhaarAdapter {
  initiateOtp(aadhaarNumber: string): Promise<AadhaarOtpInitResult>;
  verifyOtp(txnId: string, otp: string): Promise<AadhaarVerifiedIdentity>;
}

interface PendingOtpTxn {
  aadhaarHash: string;
  aadhaarLast4: string;
  otp: string;
  createdAt: number;
}

const OTP_TTL_SECONDS = 60 * 10; // 10 minutes
const aadhaarBreaker = getCircuitBreaker("aadhaar-ekyc", {
  failureThreshold: 5,
  resetTimeoutMs: 15_000,
  callTimeoutMs: 5000,
});

export class MockAadhaarAdapter implements AadhaarAdapter {
  async initiateOtp(aadhaarNumber: string): Promise<AadhaarOtpInitResult> {
    return withSpan("aadhaar.initiateOtp", {}, async () => {
      const clean = aadhaarNumber.replace(/\s+/g, "");
      if (!/^\d{12}$/.test(clean)) {
        throw new Error("Aadhaar number must be exactly 12 digits.");
      }

      return aadhaarBreaker.execute(async () => {
        const txnId = `UIDAI-MOCK-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
        const otp = "123456"; // Fixed mock OTP for reliable testing

        const pending: PendingOtpTxn = {
          aadhaarHash: hashAadhaar(clean),
          aadhaarLast4: clean.slice(-4),
          otp,
          createdAt: Date.now(),
        };

        await withTimeout(
          cacheSet(`aadhaar:otp:${txnId}`, pending, OTP_TTL_SECONDS),
          3000,
          "aadhaar.otp.store"
        );

        return {
          txnId,
          maskedMobile: "XXXXXX4829",
          demoOtpHint: otp,
        };
      });
    });
  }

  async verifyOtp(txnId: string, otp: string): Promise<AadhaarVerifiedIdentity> {
    return withSpan("aadhaar.verifyOtp", { "aadhaar.txn_id": txnId }, async () => {
      return aadhaarBreaker.execute(async () => {
        const cacheKey = `aadhaar:otp:${txnId}`;
        const record = await withTimeout(
          cacheGet<PendingOtpTxn>(cacheKey),
          3000,
          "aadhaar.otp.lookup"
        );

        if (!record) {
          throw new Error(
            "OTP session expired or invalid. Please request a new OTP."
          );
        }

        if (Date.now() - record.createdAt > OTP_TTL_SECONDS * 1000) {
          await cacheDel(cacheKey);
          throw new Error("OTP has expired. Please request a new OTP.");
        }

        if (otp.trim() !== record.otp) {
          throw new Error(
            "Invalid OTP entered. Please enter 123456 for mock verification."
          );
        }

        await cacheDel(cacheKey);

        const last4 = record.aadhaarLast4;
        const aadhaarHash = record.aadhaarHash;

        // Deterministic demo profiles based on last 4 digits:
        // Any Aadhaar ending in "0000" or "2011" simulates a minor (<18 years old)
        const isMinorTest = last4 === "0000" || last4 === "2011";

        if (isMinorTest) {
          return {
            verified: true,
            name: "Aarav Sharma",
            dob: "2011-06-15",
            city: "Jaipur",
            state: "Rajasthan",
            aadhaarHash,
            aadhaarLast4: last4,
          };
        }

        if (last4 === "4321") {
          return {
            verified: true,
            name: "Priya Deshmukh",
            dob: "1992-08-19",
            city: "Pune",
            state: "Maharashtra",
            aadhaarHash,
            aadhaarLast4: last4,
          };
        }

        return {
          verified: true,
          name: "Rajesh Kumar Verma",
          dob: "1989-03-14",
          city: "New Delhi",
          state: "Delhi",
          aadhaarHash,
          aadhaarLast4: last4,
        };
      });
    });
  }
}

export const aadhaarAdapter: AadhaarAdapter = new MockAadhaarAdapter();
